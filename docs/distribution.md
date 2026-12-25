# 分发清单（发版后照这张表走一遍）

每完成一项，"GitHub 流量"里的 `referrers` 就会多一条能对得上号的来源；面板里能直接看出哪个渠道在带人、哪个纯占位。

## 1. 索引与市场（一次性 + 版本更新时补）

| 渠道 | 入口 | 需要什么 | 状态 |
| --- | --- | --- | --- |
| dsh-market 索引仓 | PR 到 `index.json` / 条目仓 | 包名、一句话、安装命令、topics | 已在推进 |
| awesome-dsh-plugin | 目录仓 `plugins.json` PR | 同上，注意 CI 只读 `stars` 与 `githubReleaseDownloads` | 待收录 |
| skillpie | `skillpie submit` | 目录 + 说明 | 待提交 |
| dshopen 插件索引 | `index.json` 收录 | 包名 + 描述 | 待提交 |
| GitHub Topics | 仓库设置 | `deepseek-harness`、`dsh-plugin`、`dsh`、`plugin` | 已设置 |

## 2. 社区帖子（一次发，长期带 referrer）

| 平台 | 语言 | 帖子角度 | 备注 |
| --- | --- | --- | --- |
| V2EX（程序员节点） | 中文 | 「DSH 里把模力公园的 35 个模型一次接进来」 | 别写成广告，写清楚解决什么问题 |
| 掘金 / 知乎 | 中文 | 「在 DSH 里管理第三方模型网关」教程向 | 带安装命令与截图 |
| Reddit r/LocalLLaMA | 英文 | "Gateway plugin for DeepSeek Harness" | 必须英文标题，正文说明协议兼容 |
| Hacker News | 英文 | Show HN | 只在有可下载资产时发 |
| X / 微博 | 中英 | 一张截图 + 一行安装 | 配 GIF 效果更好 |

## 3. 每条渠道都要带的四样东西

1. 一句话价值：`在 DSH 里登录模力公园，35 个对话模型一次装好，余额挂在输入框上`
2. 一行安装：`dsh plugin --profile web add github:pinocaoai/dsh-molipark-tokens`
3. 一张图：`docs/images/panel.png`（账户弹层，信息密度最高）
4. 一个去处：仓库 README 或 Release 资产，别让人再找

## 4. 发帖模板

**V2EX / 掘金（中文）**

> 标题：DSH 里接模力公园：35 个对话模型一次装好，余额直接显示在输入框右边
>
> 正文：DSH 的模型列表要手动一个个加 id，换网关就得重抄一遍。这个插件做三件事：登录平台账号（或贴 API Key）、把密钥勾选范围内的对话模型一次性补进 `llm-pi-ai` 的 `moli-park` provider、把余额和今日用量挂在输入框右边。
> 已有手配的 provider 不会被动；退出登录只删插件自己建的那份。
> 安装：`dsh plugin --profile web add github:pinocaoai/dsh-molipark-tokens`
> 仓库：https://github.com/pinocaoai/dsh-molipark-tokens

**Reddit r/LocalLLaMA（English）**

> Title: A DSH plugin that syncs a model gateway's catalog into the model picker
>
> Body: DeepSeek Harness wants model ids entered by hand. This plugin logs into the gateway (API key or account), pulls the catalog your key is allowed to use, and writes it into the `moli-park` provider — existing manual config is merged, not replaced. Balance and today's usage sit next to the composer.
> Install: `dsh plugin --profile web add github:pinocaoai/dsh-molipark-tokens`
> Repo (MIT): https://github.com/pinocaoai/dsh-molipark-tokens

## 5. 发完看哪里

- 面板：`referrers` 出现新来源、`views.uniques` 涨、`popular paths` 指向 README → 渠道有效。
- 24 小时内 `referrers` 仍为空 → 帖子没带链接，或平台把跳转抹成了 direct。
- 只有 stars 涨、`clones`/`downloads` 不动 → 看的人没装，回头改首屏（安装命令是否在第一屏、图是否有信息量）。
