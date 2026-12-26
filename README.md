# dsh-molipark-tokens

[![stars](https://img.shields.io/github/stars/pinocaoai/dsh-molipark-tokens?style=flat-square)](https://github.com/pinocaoai/dsh-molipark-tokens/stargazers)
[![license](https://img.shields.io/github/license/pinocaoai/dsh-molipark-tokens?style=flat-square)](LICENSE)
[![dsh](https://img.shields.io/badge/dsh-%3E%3D0.2.3-4d6bfe?style=flat-square)](https://github.com/pinocaoai/dsh-molipark-tokens)

**在 DeepSeek Harness 里直连模力公园（Molipark Tokens，[tokens.pinocao.top](https://tokens.pinocao.top)）：登录一次，平台目录里 63 个模型一目了然，把其中 35 个对话模型一次性装进 DSH 模型列表，余额和今日用量常驻在输入框右边。**

插件本身免费。费用只发生在平台侧——按实际调用扣积分，充值在平台控制台完成。

```sh
dsh plugin --profile web add github:pinocaoai/dsh-molipark-tokens
```

重启 DSH（`systemctl restart dsh-web` 或你本机的启动方式），刷新页面 → 点输入框右边的「接入」→ 登录 → 「一键接入模型」，30 秒结束。

> 尚未发布到 npm，所以走 `github:` 安装；已发到插件市场的条目用同样的包名。

## 界面

### 输入框里的入口

![输入框工具行的入口](docs/images/entry.png)

未登录显示「接入」；登录后变成品牌图标 + 余额，点一下打开账户弹层。

### 账户弹层

![账户弹层](docs/images/panel.png)

余额、今日调用、今日消耗三个数字并排；下面是一键接入模型，以及刷新 / 充值 / 退出登录。

### 模型选择器

![模型选择器](docs/images/models.png)

「模力公园」是独立分组，并按「海外厂商在前、国内厂商在后」排序：上面是 Anthropic / OpenAI 的条目，往下才到 DeepSeek、Qwen、豆包。带 `:free` 后缀的免费模型有自己的小分组，不扣积分的和要扣的分开看。

> 三张图是**界面示意**：组件、文案和布局按插件真实渲染逻辑还原（`lib/client.js`），实机颜色取自当前的 DSH 主题变量，所以你的主题下配色会不同。

## 模型清单

平台目录公开在 [`GET /v1/models`](https://tokens.pinocao.top/v1/models)，当前共 **63 个**：对话 35、图像 11、视频 17。下面全部列出，按「海外厂商在前、国内厂商在后」排。

> 插件「一键接入模型」只写 **对话** 模型（`type: chat`）；图像、视频模型走 DSH 自己的媒体能力，不进模型选择器。

### 对话模型（35 个）

海外厂商 23 个：

| 模型 id | 厂商 | 说明 | 计费 |
| --- | --- | --- | --- |
| `claude-fable-5-2` | Anthropic | 对话 |  |
| `claude-fable-5-2-thinking` | Anthropic | 对话 |  |
| `claude-haiku-5-5` | Anthropic | 对话 |  |
| `claude-haiku-5-5-thinking` | Anthropic | 对话 |  |
| `claude-opus-5-5` | Anthropic | 对话 |  |
| `claude-opus-5-6` | Anthropic | 对话 |  |
| `claude-sonnet-5-5` | Anthropic | 对话 |  |
| `claude-sonnet-5-6` | Anthropic | 对话 |  |
| `gpt-6-astra` | OpenAI | OpenAI GPT-6 旗舰，最强通用推理与长文理解 |  |
| `gpt-6.1-sol` | OpenAI | OpenAI GPT-6.1 主力模型，综合能力最均衡 |  |
| `gpt-6.1-terra` | OpenAI | OpenAI GPT-6.1 系列，能力与成本兼顾 |  |
| `gpt-6.2-astra` | OpenAI | 对话 |  |
| `gpt-6.2-sol` | OpenAI | 对话 |  |
| `gemini-3.8-flash` | Google | Google Gemini 3.8 对话模型 |  |
| `gemini-helium` | Google | Gemini Helium（轻量） |  |
| `grok-4.6` | xAI | xAI Grok 系列，实时信息与推理见长 |  |
| `grok-4.7` | xAI | xAI Grok 系列，实时信息与推理见长 |  |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | nvidia | — | 免费 |
| `nvidia/nemotron-3.5-lightning:free` | nvidia | — | 免费 |
| `nvidia/nemotron-3.5-super-vl:free` | nvidia | — | 免费 |
| `liquid/lfm-3-1.7b:free` | liquid | — | 免费 |
| `recursive/flint-v1.1:free` | recursive | — | 免费 |
| `~recursive/flint-latest:free` | ~recursive | — | 免费 |

国内厂商 12 个：

| 模型 id | 厂商 | 说明 | 计费 |
| --- | --- | --- | --- |
| `deepseek-v4-pro` | DeepSeek | DeepSeek 旗舰推理模型，数学与代码突出 |  |
| `deepseek-v4.1-flash-1017` | DeepSeek | DeepSeek 轻量高速版，中文与代码性价比高 |  |
| `deepseek-v4.1-flash-1214` | DeepSeek | DeepSeek V4.1 Flash（1214 快照） |  |
| `qwen3.7-max` | 阿里巴巴 | 阿里通义千问旗舰，中文与工具调用能力强 |  |
| `qwen3.7-plus` | 阿里巴巴 | 阿里通义千问增强版，能力与成本平衡 |  |
| `qwen3.8-flash` | 阿里巴巴 | 阿里通义千问轻量版，响应快、价格低 |  |
| `qwen3.8-max-0902` | 阿里通义 | 阿里通义千问旗舰，中文与工具调用能力强 |  |
| `dola-seed-2-1-turbo-260628` | 字节跳动 | 豆包 Seed 系列轻量对话模型，性价比高 |  |
| `seed-2-0-code-preview-260328` | 字节跳动 | 字节豆包 Seed 代码专用模型 |  |
| `seed-2-0-mini-260428` | 字节跳动 | 字节豆包 Seed 轻量对话模型 |  |
| `MiniMax-M3` | MiniMax | MiniMax 多模态对话模型，中文表现稳定 |  |
| `kimi-k3` | Moonshot | 月之暗面 Kimi，超长上下文与中文写作 |  |

### 图像模型（11 个）

海外厂商 9 个：

| 模型 id | 厂商 | 说明 | 计费 |
| --- | --- | --- | --- |
| `gpt-image-2-all` | OpenAI | OpenAI 图像模型通用通道，性价比高 |  |
| `gpt-image-2-vip` | OpenAI | OpenAI 图像模型 VIP 通道，出图更稳定 |  |
| `gpt-image-2.5-all` | OpenAI | OpenAI 图像生成模型，支持文生图与参考图改图 |  |
| `gpt-image-2.5-sunburst-2026-09-08` | OpenAI | OpenAI 最新图像模型，支持文生图与参考图精修 |  |
| `gemini-3-pro-image-preview-2k` | Google | Google 图像模型，支持 2K/4K 出图与参考图改图 |  |
| `gemini-3-pro-image-preview-4k` | Google | Google 图像模型，支持 2K/4K 出图与参考图改图 |  |
| `gemini-3.1-flash-image-preview-4k` | Google | Google 轻量图像模型，出图快、支持 4K |  |
| `nano-banana-2` | Google | Google Gemini 图像模型（Nano Banana 2），改图一致性强 |  |
| `flux-2-pro` | Black Forest Labs | Black Forest Labs Flux 2 Pro，写实与文字渲染强 |  |

国内厂商 2 个：

| 模型 id | 厂商 | 说明 | 计费 |
| --- | --- | --- | --- |
| `seedream-4-0-250828` | 字节跳动 | 字节 Seedream 4 图像模型，中文理解好 |  |
| `seedream-5-0-flash-260915` | 字节跳动 | 字节 Seedream 5 快速版，出图速度快 |  |

### 视频模型（17 个）

全部为国内厂商（海外暂无视频模型上架）：

| 模型 id | 厂商 | 说明 | 计费 |
| --- | --- | --- | --- |
| `wan2.6-i2v` | 阿里巴巴 | 阿里通义万相 2.6 图生视频 |  |
| `wan2.6-r2v` | 阿里巴巴 | 阿里通义万相 2.6 参考图生视频 |  |
| `wan2.6-r2v-flash` | 阿里巴巴 | 阿里通义万相 2.6 参考图生视频快速版 |  |
| `wan2.6-t2v` | 阿里巴巴 | 阿里通义万相 2.6 文生视频 |  |
| `wan2.7-i2v` | 阿里通义 | 阿里通义万相 2.7 视频模型，按秒计费 |  |
| `wan2.7-r2v` | 阿里通义 | 阿里通义万相 2.7 视频模型，按秒计费 |  |
| `wan2.7-t2v` | 阿里通义 | 阿里通义万相 2.7 视频模型，按秒计费 |  |
| `wan2.7-videoedit` | 阿里通义 | 阿里通义万相 2.7 视频模型，按秒计费 |  |
| `wan3.0-video` | 阿里通义 | 阿里通义万相 3.0 视频模型（平台推荐） |  |
| `wan3.0-video-prime` | 阿里通义 | 阿里通义万相 3.0 高配视频模型 |  |
| `doubao-seedance-2-0-fast-260128` | 字节跳动 | 豆包 Seedance 2.0 快速版视频生成 |  |
| `doubao-seedance-2-0-mini-260615` | 字节跳动 | 豆包 Seedance 2.0 轻量版视频生成 |  |
| `doubao-seedance-2-5-260628` | 字节跳动 | 豆包 Seedance 2.5 视频生成，支持文生/图生视频与音轨 |  |
| `minimax-h3-firstlast` | MiniMax | 首帧图 + 尾帧图 + 提示词生成自然过渡视频，支持 1-15 秒 |  |
| `minimax-h3-int8` | MiniMax | 参考图 + 参考音频驱动人物动作与口型，传 image / audio 各 1 个 |  |
| `minimax-h3-multi-ref` | MiniMax | 最多 9 张参考图 + 3 段参考音频（image_0 必填），支持 480P/768P/1088P（默认 1080P）与极速/中等/高质量 |  |
| `minimax-h3-text` | MiniMax | MiniMax H3 纯文字提示词生成视频，支持 ratio 16:9/9:16 等、480P/768P（默认 1080P 就近映射）、1-15 秒 |  |

### 另有 5 个带免费额度的模型（平台侧资源包）

公开目录里查不到这 5 只——它们不随 `/v1/models` 公开，**登录后按密钥白名单下发**。额度来自火山方舟「免费在线推理资源包」，每个模型 50 万 token：

| 模型 ID | 说明 | 免费额度 |
| --- | --- | --- |
| `deepseek-v4-flash-ga-260731` | DeepSeek-V4-Flash 正式版 | 500,000 token |
| `deepseek-v4-1-flash-260910` | DeepSeek-V4.1-Flash | 500,000 token |
| `doubao-seed-2-1-lite-260915` | Doubao-Seed-2.1-lite | 500,000 token |
| `glm-5-3-flash-260828` | GLM-5.3-Flash | 500,000 token |
| `kimi-k3-1-pro-261024` | Kimi-K3.1-Pro | 500,000 token |

这几只走的是「先抵扣免费额度、用尽后按量付费」的资源包。平台在额度剩 1 万 token（即用满 49 万）时就把该模型自动停用，调度层切到下一个可用模型，所以**正常情况下不会悄悄滑进付费扣费**。额度用完想继续用，得在[控制台](https://tokens.pinocao.top/console)充值；免费额度不会自动续。

登录后点「一键接入模型」，可用的模型（含这几只带免费额度的）会直接补进 DSH 模型列表，不需要额外配置。

清单随平台更新，**以接入那一刻 `/v1/models` 返回的为准**；插件还叠加一层密钥白名单——这把密钥在平台上勾了哪些模型，就只接入哪些。

## 功能

- **两种登录**：粘贴 API Key，或用平台账号（手机号 / 邮箱）+ 密码
- **账户速览**：余额、今日调用次数 / Token 数 / 消费金额，常驻输入框右侧
- **一键接入模型**：补进 `llm-pi-ai` 的 `moli-park` provider，已手动配过的字段与模型条目原样保留，只补缺的
- **跟随密钥白名单**：密钥在平台上勾了哪些模型，就只接入哪些
- **充值引导**：内置客服微信二维码与控制台入口，余额不足时给提示
- **免费额度模型开箱可用**：带免费额度的模型登录后直接出现在可接入列表里，用尽自动停用、不滑入付费
- **不破坏现有配置**：你手配过「模力公园」provider 就复用；只有插件自己新建的那份才会在退出登录时移除
- **同源路由**：密钥只存在宿主凭据存储，HTTP 路由拒绝跨源请求

## 为什么不用手配 Models 页

| | 手动配 Models 页 | 本插件 |
| --- | --- | --- |
| 找模型 | 一个个抄 model id | 一次拉全平台目录 |
| 密钥 | 自己塞进环境变量/配置 | 存宿主凭据库，不落浏览器 |
| 余额 | 切控制台看 | 输入框边上一直显示 |
| 白名单 | 自己记，容易配错 | 跟随密钥勾选自动过滤 |
| 退出 | 配置残留要手工清 | 只删插件自己建的 provider |

落点与手工配置等价：`llm-pi-ai` → `providers.moli-park`，密钥引用 `MOLI_PARK_API_KEY`。

## 常见问题

**会覆盖我现有的模型配置吗？**
不会。provider 已存在就合并：只补缺的模型条目，已有字段不动。

**为什么模型没出现？**
三种常见原因：这把密钥在平台上没勾选那个模型；平台目录里没有对话类模型；接入后没刷新模型选择器。点账户弹层里的「刷新」再试。

**密钥存在哪？**
DSH 宿主凭据存储（`dsh-molipark-tokens/identity`），不进浏览器 localStorage；宿主路由要求 Origin 与 Host 同源，跨源一律 403。没有遥测，没有第三方统计。

**能接自建平台吗？**
能。在 profile 补丁里改 `baseUrl`：

```yaml
- id: dsh-molipark-tokens
  name: dsh-molipark-tokens
  config:
    baseUrl: https://tokens.example.com
```

## 工作原理

| 半边 | 位置 | 职责 |
| --- | --- | --- |
| 宿主端 | `lib/index.js` | 注册同源 `POST /dsh-molipark-tokens/api`，代理平台接口（登录、余额、模型目录）；登录态存 `dsh-molipark-tokens/identity` 凭据记录 |
| 客户端 | `lib/client.js` | 在 `conversation.input.right` 与 `shell.overlay` 注册入口按钮和账户弹层；模型写入走 `ctx.remote.settings` / `ctx.remote.credentials` |

密码登录时，如果账号还没有可用密钥，插件会为你在平台创建一把名为「Molipark Tokens 插件」的密钥；也可以完全不用密码登录，只贴 API Key。

兼容性：Node ≥ 22.13、DSH ≥ 0.2.3（实测 0.3.0-rc.4；0.2.3 起宿主路由默认走 admission，本插件的 HTTP 路由因此受宿主认证保护）。

## 发布产物

每个 Release 附 `dsh-molipark-tokens-<version>.tgz`，可直接 `dsh plugin add ./dsh-molipark-tokens-0.1.0.tgz` 离线安装：

```sh
npm pack --pack-destination dist   # 或 node scripts/package-tgz.mjs
```

`.github/workflows/release-smoke.yml` 在每次发版和每天定时下载该资产做安装冒烟，保证「能装」这件事一直成立。

## License

MIT
