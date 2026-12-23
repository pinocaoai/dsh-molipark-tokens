# dsh-molipark-tokens

模力公园（Molipark Tokens，平台地址 [tokens.pinocao.top](https://tokens.pinocao.top)）的 DeepSeek Harness 插件。

在 DSH 里直接登录平台账号，看余额和今日用量，一键把平台上的对话模型补进 DSH 模型列表，然后开聊。插件本身免费，费用只发生在平台侧——按实际调用量扣积分，充值在平台控制台完成。

## 功能

- **两种登录**：粘贴 API Key，或用平台账号（手机号 / 邮箱）+ 密码登录
- **账户速览**：余额、今日调用次数 / Token 数 / 消费金额，常驻输入框右侧
- **一键接入模型**：把平台当前可用的对话模型补进 `llm-pi-ai` 的 `moli-park` provider，已手动配过的字段和模型条目原样保留，只补缺的
- **跟随密钥白名单**：这把密钥在平台上勾选了哪些模型，就只接入哪些
- **充值引导**：内置客服微信二维码与控制台入口
- **不破坏现有配置**：如果你已经手配过「模力公园」provider，插件复用它、不整块覆盖；只有插件自己新建的 provider 才会在退出登录时移除
- **同源路由**：密钥只存在宿主凭据存储里，HTTP 路由拒绝跨源请求

## 安装

```sh
dsh plugin --profile web add dsh-molipark-tokens
```

装完重启 DSH（`systemctl restart dsh-web` 或你本机对应的启动方式），刷新页面。

## 使用

1. 点输入框右边的「接入」（登录后显示品牌图标 + 余额）
2. 选 **API Key** 粘贴密钥，或选 **账号密码** 登录
3. 点 **一键接入模型**
4. 点输入框上方的模型选择器，选「模力公园」下的任意模型开始对话

在[控制台](https://tokens.pinocao.top/console)可以创建密钥、查看用量明细、充值；接口文档见 [tokens.pinocao.top/docs](https://tokens.pinocao.top/docs)。

## 配置

默认平台地址是 `https://tokens.pinocao.top`，需要指向自建或镜像时在 profile 补丁里改：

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

密码登录时，如果该账号还没有可用密钥，插件会为你在平台创建一把名为「Molipark Tokens 插件」的密钥。也可以完全不用密码登录，只贴 API Key。

模型写入落在 `llm-pi-ai` 的 `providers.moli-park`，密钥引用是 `MOLI_PARK_API_KEY`，与手动在 Models 页配置等价。

## 隐私

- 密钥与会话令牌只写入 DSH 宿主凭据存储，不进浏览器 localStorage，也不会发往 `tokens.pinocao.top` 之外的地址
- 没有遥测，没有第三方统计
- 宿主路由要求 Request Origin 与 Host 同源，跨源请求一律 403

## License

MIT
