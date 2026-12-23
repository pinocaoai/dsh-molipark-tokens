/**
 * dsh-molipark-tokens — Cordis entry (host half).
 *
 * POST /dsh-molipark-tokens/api carries a JSON action envelope:
 *   { action: 'status' }                                → { ok, loggedIn, mode, user, balance_cny, today, … }
 *   { action: 'login-key', key }                        → { ok, …status }
 *   { action: 'login-password', account, password }     → { ok, …status }
 *   { action: 'logout' }                                → { ok }
 *   { action: 'models' }                                → { ok, apiKey, baseURL, models }
 *   { action: 'recharge' }                              → { ok, consoleUrl, qrUrl, docsUrl }
 *
 * 登录态存放在 `dsh-molipark-tokens/identity` 凭据记录里（{ key?, token?, account?, user?, expiresAtMS? }）。
 * 路由仅接受同源请求，因此每个 action 都等同于「本机用户自己的操作」。
 * 插件本身不持有任何计费逻辑：所有消费都发生在平台侧（tokens.pinocao.top）。
 */

export const ROUTE = '/dsh-molipark-tokens/api'
export const IDENTITY_RECORD = 'dsh-molipark-tokens/identity'

const DEFAULT_BASE_URL = 'https://tokens.pinocao.top'
const MAX_BODY = 64 * 1024
/** 账号密码登录时自动创建的密钥名（仅在该账号还没有可用密钥时创建一次）。 */
const PLUGIN_KEY_NAME = 'Molipark Tokens 插件'
const REQUEST_TIMEOUT_MS = 15_000

/** One issue in the Standard Schema config vocabulary. */
const issue = (message, ...path) => ({ message, path: path.length ? path : undefined })

export const Config = {
  '~standard': {
    version: 1,
    vendor: 'dsh-molipark-tokens',
    validate(input) {
      if (input === undefined || input === null) return { value: {} }
      if (typeof input !== 'object' || Array.isArray(input)) return { issues: [issue('expected an object')] }
      const issues = []
      const value = {}
      const raw = input.baseUrl
      if (raw !== undefined) {
        if (typeof raw !== 'string' || !raw.trim()) {
          issues.push(issue('expected a non-empty string', 'baseUrl'))
        } else {
          try {
            const url = new URL(raw.trim())
            if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('protocol')
            value.baseUrl = raw.trim().replace(/\/+$/, '')
          } catch {
            issues.push(issue('expected an absolute http(s) URL', 'baseUrl'))
          }
        }
      }
      return issues.length ? { issues } : { value }
    },
  },
}

/* ── platform http ───────────────────────────────────────────────────── */

class MoliparkError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'MoliparkError'
    this.status = status
    this.data = data
  }
}

/** 平台接口的 JSON 请求；错误统一转成带 status 的 MoliparkError。 */
async function request(cfg, path, options = {}) {
  const headers = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const bearer = options.key || options.token
  if (bearer) headers.Authorization = `Bearer ${bearer}`
  let response
  try {
    response = await fetch(cfg.baseUrl + path, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    throw new MoliparkError(`无法连接 ${cfg.baseUrl}：${error?.message ?? error}`, 0)
  }
  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }
  if (!response.ok) {
    const message = data?.error?.message || data?.detail || data?.message || `HTTP ${response.status}`
    throw new MoliparkError(String(message), response.status, data)
  }
  return data
}

/* ── identity credential record ──────────────────────────────────────── */

async function readIdentity(ctx) {
  try {
    const credentials = await ctx.get('credentials')
    const record = await credentials.readRecord(IDENTITY_RECORD)
    const payload = record?.payload
    if (!payload || typeof payload !== 'object') return null
    if (!payload.key && !payload.token) return null
    return payload
  } catch {
    return null
  }
}

async function writeIdentity(ctx, payload) {
  const credentials = await ctx.get('credentials')
  await credentials.modifyRecord(IDENTITY_RECORD, () => ({ kind: 'grant', payload }))
}

async function clearIdentity(ctx) {
  await writeIdentity(ctx, { key: '', token: '', account: '', expiresAtMS: 0 })
}

function identityLive(identity) {
  return Boolean(identity?.token) && (!identity.expiresAtMS || identity.expiresAtMS > Date.now())
}

function maskKey(key) {
  const raw = String(key || '')
  if (raw.length <= 10) return raw ? '••••' : ''
  return `${raw.slice(0, 6)}••••${raw.slice(-4)}`
}

/* ── account snapshot ────────────────────────────────────────────────── */

function snapshot(cfg, extra) {
  return {
    ok: true,
    baseUrl: cfg.baseUrl,
    consoleUrl: `${cfg.baseUrl}/console`,
    docsUrl: `${cfg.baseUrl}/docs`,
    qrUrl: `${cfg.baseUrl}/assets/support-qr.png`,
    ...extra,
  }
}

/**
 * 登录态 + 余额快照。密钥优先（/v1/me 一次拿全）；密钥不可用时若还有控制台
 * 会话令牌，则退回 /me + /me/live，等真正接入模型时再补一把密钥。
 */
async function readStatus(ctx, cfg) {
  const identity = await readIdentity(ctx)
  if (!identity) return snapshot(cfg, { loggedIn: false })

  if (identity.key) {
    try {
      const data = await request(cfg, '/v1/me', { key: identity.key })
      return snapshot(cfg, {
        loggedIn: true,
        mode: 'key',
        user: data.user || identity.user || null,
        key: data.key || null,
        keyMasked: maskKey(identity.key),
        balance_cny: Number(data.balance_cny) || 0,
        today: data.today || { calls: 0, tokens: 0, cost_cny: 0 },
      })
    } catch (error) {
      if (!(error instanceof MoliparkError) || (error.status !== 401 && error.status !== 403)) throw error
      // 密钥被停用/删除：丢掉它，再看会话是否还能用
      await writeIdentity(ctx, { ...identity, key: '' })
      if (!identityLive(identity)) return snapshot(cfg, { loggedIn: false, expired: true })
    }
  }

  if (identityLive(identity)) {
    try {
      const me = await request(cfg, '/me', { token: identity.token })
      const live = await request(cfg, '/me/live', { token: identity.token })
      return snapshot(cfg, {
        loggedIn: true,
        mode: 'session',
        user: me,
        key: null,
        keyMasked: '',
        balance_cny: Number(live?.balance_cny) || 0,
        today: live?.today || { calls: 0, tokens: 0, cost_cny: 0 },
      })
    } catch (error) {
      if (!(error instanceof MoliparkError) || (error.status !== 401 && error.status !== 403)) throw error
      await clearIdentity(ctx)
      return snapshot(cfg, { loggedIn: false, expired: true })
    }
  }

  return snapshot(cfg, { loggedIn: false })
}

/**
 * 取一把可用的 API Key：已有的先验活；失效或没有时，用控制台会话为插件创建一把。
 * 返回 { apiKey, created }。
 */
async function ensureApiKey(ctx, cfg) {
  const identity = await readIdentity(ctx)
  if (!identity) throw new MoliparkError('请先登录模力公园（Molipark Tokens）', 401)

  if (identity.key) {
    try {
      await request(cfg, '/v1/me', { key: identity.key })
      return { apiKey: identity.key, created: false }
    } catch (error) {
      if (!(error instanceof MoliparkError) || (error.status !== 401 && error.status !== 403)) throw error
      await writeIdentity(ctx, { ...identity, key: '' })
    }
  }

  if (!identityLive(identity)) throw new MoliparkError('登录已过期，请重新登录', 401)

  let created
  try {
    created = await request(cfg, '/keys', {
      method: 'POST',
      token: identity.token,
      body: { name: PLUGIN_KEY_NAME },
    })
  } catch (error) {
    // 10 把有效密钥上限：提示用户去控制台清理，而不是抛原始错误
    if (error instanceof MoliparkError && /最多创建/.test(error.message)) {
      throw new MoliparkError('该账号的 API Key 已达上限，请到控制台删除不用的密钥，或直接用 API Key 登录', error.status)
    }
    throw error
  }
  const apiKey = String(created?.key || '')
  if (!apiKey) throw new MoliparkError('平台没有返回可用的 API Key', 500)
  await writeIdentity(ctx, { ...identity, key: apiKey })
  return { apiKey, created: true }
}

/* ── dispatch ────────────────────────────────────────────────────────── */

async function dispatch(ctx, cfg, body) {
  const action = typeof body?.action === 'string' ? body.action : ''
  switch (action) {
    case 'status':
      return readStatus(ctx, cfg)

    case 'login-key': {
      const key = String(body.key ?? '').trim()
      if (!key) throw new MoliparkError('请输入 API Key', 400)
      let data
      try {
        data = await request(cfg, '/v1/me', { key })
      } catch (error) {
        if (error instanceof MoliparkError && (error.status === 401 || error.status === 403)) {
          throw new MoliparkError('API Key 无效或已停用', 401)
        }
        throw error
      }
      const previous = await readIdentity(ctx)
      await writeIdentity(ctx, {
        key,
        token: previous?.token || '',
        account: previous?.account || '',
        expiresAtMS: previous?.expiresAtMS || 0,
        user: data.user || null,
      })
      return readStatus(ctx, cfg)
    }

    case 'login-password': {
      const account = String(body.account ?? '').trim()
      const password = String(body.password ?? '')
      if (!account || !password) throw new MoliparkError('请输入账号与密码', 400)
      let data
      try {
        data = await request(cfg, '/auth/login', { method: 'POST', body: { account, password } })
      } catch (error) {
        if (error instanceof MoliparkError && (error.status === 401 || error.status === 403)) {
          throw new MoliparkError(error.message || '账号或密码不正确', 401)
        }
        throw error
      }
      const token = String(data?.token || '')
      if (!token) throw new MoliparkError('登录成功但没有拿到会话令牌', 500)
      const previous = await readIdentity(ctx)
      // 换账号登录时不能沿用上一个账号的密钥
      const sameAccount = previous?.account && previous.account === account
      await writeIdentity(ctx, {
        token,
        account,
        user: data.user || null,
        expiresAtMS: Date.now() + 7 * 24 * 60 * 60 * 1000,
        key: sameAccount ? (previous?.key || '') : '',
      })
      return readStatus(ctx, cfg)
    }

    case 'logout': {
      const identity = await readIdentity(ctx)
      if (identityLive(identity)) {
        try {
          await request(cfg, '/auth/logout', { method: 'POST', token: identity.token })
        } catch { /* best effort */ }
      }
      await clearIdentity(ctx)
      return { ok: true }
    }

    case 'models': {
      const { apiKey, created } = await ensureApiKey(ctx, cfg)
      const catalog = await request(cfg, '/v1/models', { key: apiKey })
      const me = await request(cfg, '/v1/me', { key: apiKey })
      const allow = String(me?.key?.model_allow || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
      let list = Array.isArray(catalog?.data) ? catalog.data : []
      // 只把对话模型写进 DSH：图片/视频模型走 DSH 的媒体能力，不在模型列表里
      list = list.filter((item) => item && typeof item.id === 'string' && item.id && (!item.type || item.type === 'chat'))
      if (allow.length > 0) list = list.filter((item) => allow.includes(item.id))
      return {
        ok: true,
        apiKey,
        created: Boolean(created),
        baseURL: `${cfg.baseUrl}/v1`,
        models: list.map((item) => ({
          id: item.id,
          vendor: item.vendor || '',
          recommended: Boolean(item.recommended),
          description: item.description || '',
        })),
      }
    }

    case 'recharge':
      return snapshot(cfg, {
        ok: true,
        consoleUrl: `${cfg.baseUrl}/console`,
        docsUrl: `${cfg.baseUrl}/docs`,
        qrUrl: `${cfg.baseUrl}/assets/support-qr.png`,
      })

    default:
      throw new MoliparkError(`unknown action: ${action || '(empty)'}`, 400)
  }
}

/* ── Cordis plugin entry ─────────────────────────────────────────────── */

export default {
  name: 'dsh-molipark-tokens',
  Config,
  inject: [],
  apply(ctx, config = null) {
    const cfg = { baseUrl: (config?.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '') }

    // HTTP carrier for the client panel (optional on headless assemblies).
    ctx.inject(['webServer'], (child) => {
      child.effect(() => child.webServer.register({
        kind: 'exact',
        path: ROUTE,
        handler: async (req, res) => {
          const send = (status, payload) => {
            res.writeHead(status, {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            })
            res.end(JSON.stringify(payload))
          }
          // Same-origin only: identity-bearing writes must never be cross-origin.
          const origin = req.headers?.origin
          if (typeof origin === 'string' && origin !== '') {
            let sameOrigin = false
            try { sameOrigin = new URL(origin).host === req.headers.host } catch { sameOrigin = false }
            if (!sameOrigin) {
              send(403, { ok: false, error: 'cross-origin request refused' })
              return
            }
          }
          if (req.method !== 'POST') {
            send(200, { ok: true, service: 'dsh-molipark-tokens', route: ROUTE })
            return
          }
          let body
          try {
            body = await readBody(req)
          } catch (error) {
            send(200, { ok: false, error: error?.message ?? String(error) })
            return
          }
          try {
            send(200, await dispatch(ctx, cfg, body))
          } catch (error) {
            send(200, {
              ok: false,
              error: error?.message ?? String(error),
              status: error?.status,
              data: error?.data,
            })
          }
        },
      }), 'dsh-molipark-tokens: http api')
    })
  },
}

/** Read a small JSON request body. */
function readBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > MAX_BODY) {
        req.destroy()
        rejectPromise(new Error('request body too large'))
      }
    })
    req.on('end', () => {
      if (!data.trim()) return resolvePromise({})
      try {
        resolvePromise(JSON.parse(data))
      } catch {
        rejectPromise(new Error('invalid JSON body'))
      }
    })
    req.on('error', rejectPromise)
  })
}

export { readStatus, ensureApiKey, readIdentity, writeIdentity, identityLive, dispatch as __dispatchForTests }
