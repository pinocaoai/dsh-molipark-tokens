#!/usr/bin/env node
/**
 * 打发布资产：dsh-molipark-tokens-<version>.tgz。
 *
 * 为什么不用 zip：`dsh plugin add <file>` 与 npm 都认 tgz；`npm pack` 还会严格按
 * package.json 的 `files` 白名单打包，不会把 .git、备份文件、dist 带进去。
 *
 * 用法：
 *   node scripts/package-tgz.mjs            # 输出到 dist/
 *   node scripts/package-tgz.mjs --check    # 只校验白名单文件都在，不打包
 */

import { execFile } from 'node:child_process'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const REQUIRED = ['lib/index.js', 'lib/client.js', 'package.json', 'cordis.patch.yml', 'README.md', 'LICENSE']

const checkOnly = process.argv.includes('--check')

function run(command, args, options) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { cwd: ROOT, ...options }, (error, stdout, stderr) => {
      if (error) reject(new Error(`${command} ${args.join(' ')} 失败：${stderr || error.message}`))
      else resolve(stdout)
    })
  })
}

const manifest = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'))

const missing = []
for (const relative of REQUIRED) {
  try {
    const info = await stat(join(ROOT, relative))
    if (!info.isFile() || info.size === 0) missing.push(`${relative}（空文件或不是文件）`)
  } catch {
    missing.push(`${relative}（不存在）`)
  }
}
if (missing.length > 0) {
  console.error(`打包前检查失败，缺这些文件：\n  - ${missing.join('\n  - ')}`)
  process.exit(1)
}

if (checkOnly) {
  console.log(`检查通过：${REQUIRED.length} 个必需文件齐全，版本 ${manifest.version}`)
  process.exit(0)
}

await mkdir(join(ROOT, 'dist'), { recursive: true })
const stdout = await run('npm', ['pack', '--pack-destination', 'dist', '--silent'])
const tarball = stdout.trim().split('\n').pop()
if (!tarball || !tarball.endsWith('.tgz')) {
  console.error(`npm pack 没有返回 tgz 文件名，实际输出：${stdout}`)
  process.exit(1)
}

const path = join(ROOT, 'dist', tarball)
const info = await stat(path)
console.log(`已生成 ${path}（${(info.size / 1024).toFixed(0)} KB）`)
console.log(`安装：dsh plugin add ${path}`)
