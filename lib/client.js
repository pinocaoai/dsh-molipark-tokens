/**
 * dsh-molipark-tokens — Web client half (module-loader bundle).
 *
 * 两处 UI：
 *   - `conversation.input.right`：输入框工具行里的紧凑入口（未登录显示「接入」，
 *     登录后显示品牌图标 + 余额）。
 *   - `shell.overlay`：账户弹层（API Key / 账号密码登录、余额与今日用量、
 *     一键把平台模型写入 DSH 模型列表、充值引导、退出登录）。
 *
 * 所有平台请求都走宿主端的 POST /dsh-molipark-tokens/api；模型写入走 Models 页
 * 同一套 Remote 命名空间（'llm-pi-ai' 的 providers 表 + MOLI_PARK_API_KEY 凭据引用）。
 */
window.__ModuleLoader__.load({
  id: 'dsh-molipark-tokens',
  factory(require) {
    var React = require('react')
    var h = React.createElement
    var NS = 'dsh-molipark-tokens'
    var API = '/dsh-molipark-tokens/api'

    var MODEL_NS = 'llm-pi-ai'
    var MODEL_ROUTE = 'moli-park'
    var KEY_REF = 'MOLI_PARK_API_KEY'
    var DEFAULT_BASE = 'https://tokens.pinocao.top'
    /** 插件自己新建过 provider 才在退出登录时移除，用户手配的那份不动。 */
    var CREATED_FLAG = 'molipark-provider-created'

    function providerCreatedByPlugin() {
      try {
        return typeof window !== 'undefined' && window.localStorage
          && window.localStorage.getItem(CREATED_FLAG) === '1'
      } catch (error) {
        return false
      }
    }

    function markProviderCreated() {
      try {
        if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(CREATED_FLAG, '1')
      } catch (error) { /* 存储不可用时只是退出登录不再自动清理 */ }
    }

    function clearProviderCreated() {
      try {
        if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem(CREATED_FLAG)
      } catch (error) { /* 同上 */ }
    }

    /** 读 llm-pi-ai 命名空间当前视图（describe().namespaces 是数组，每项带 revision）。 */
    async function readModelNamespace(ctx) {
      var describe = await ctx.remote.settings.describe()
      var namespaces = describe && Array.isArray(describe.namespaces) ? describe.namespaces : []
      for (var i = 0; i < namespaces.length; i++) {
        if (namespaces[i] && namespaces[i].ns === MODEL_NS) return namespaces[i]
      }
      return null
    }

    var zh = {
      entry: '模力公园账户',
      entryGuest: '接入',
      title: '模力公园',
      close: '关闭',
      loading: '正在连接模力公园…',
      tabKey: 'API Key',
      tabPassword: '账号密码',
      keyLabel: 'API Key',
      keyPlaceholder: '粘贴控制台创建的 API Key',
      keySubmit: '验证并登录',
      keyHint: '在控制台「API 密钥」页面创建，密钥只在创建时显示一次。',
      accountLabel: '手机号 / 邮箱',
      passwordLabel: '密码',
      passwordSubmit: '登录',
      loginHint: '用平台控制台账号登录；插件只在需要时为你创建一把名为「Molipark Tokens 插件」的密钥。',
      openConsole: '打开控制台',
      openDocs: '接入文档',
      balance: '余额',
      todayCalls: '今日调用',
      todayTokens: 'Token',
      todayCost: '今日消费',
      connect: '一键接入模型',
      connecting: '正在写入模型配置…',
      connectDone: '已接入 {n} 个模型，点输入框上方的模型选择器即可切换',
      connectNoModel: '没有可用的对话模型',
      refresh: '刷新',
      recharge: '充值',
      rechargeTitle: '扫码加客服微信充值',
      rechargeHint: '充值到账后回到这里点「刷新」即可继续使用。',
      rechargeConsole: '前往控制台',
      logout: '退出登录',
      loggedOut: '已退出登录',
      expired: '登录已过期，请重新登录',
      failed: '操作失败',
      lowBalance: '余额不足，请及时充值',
      keyMode: 'API Key 登录',
      sessionMode: '账号登录',
    }

    var en = {
      entry: 'Molipark Tokens account',
      entryGuest: 'Connect',
      title: 'Molipark Tokens',
      close: 'Close',
      loading: 'Connecting to Molipark Tokens…',
      tabKey: 'API Key',
      tabPassword: 'Account',
      keyLabel: 'API Key',
      keyPlaceholder: 'Paste an API key from the console',
      keySubmit: 'Verify and sign in',
      keyHint: 'Create one on the console API keys page; it is shown only once.',
      accountLabel: 'Phone / email',
      passwordLabel: 'Password',
      passwordSubmit: 'Sign in',
      loginHint: 'Sign in with your console account.',
      openConsole: 'Open console',
      openDocs: 'Docs',
      balance: 'Balance',
      todayCalls: 'Calls today',
      todayTokens: 'Tokens',
      todayCost: 'Spent today',
      connect: 'Add all models',
      connecting: 'Writing model config…',
      connectDone: '{n} models added. Open the model picker above the composer.',
      connectNoModel: 'No chat models available',
      refresh: 'Refresh',
      recharge: 'Top up',
      rechargeTitle: 'Scan to top up via support',
      rechargeHint: 'After topping up, click Refresh.',
      rechargeConsole: 'Open console',
      logout: 'Sign out',
      loggedOut: 'Signed out',
      expired: 'Session expired, please sign in again',
      failed: 'Failed',
      lowBalance: 'Low balance — please top up',
      keyMode: 'Signed in with API key',
      sessionMode: 'Signed in with account',
    }

    var pageT = function (key) { return zh[key] != null ? zh[key] : (en[key] != null ? en[key] : key) }

    async function api(action, extra) {
      var response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ action: action }, extra || {})),
      })
      var payload = await response.json()
      if (!payload || payload.ok !== true) {
        var error = new Error((payload && payload.error) || 'request failed')
        error.status = payload && payload.status
        throw error
      }
      return payload
    }

    /* ── 轻量 store：入口按钮与弹层共享登录态 ───────────────────────────── */

    var runtimeCtx = null
    var store = {
      state: {
        open: false,
        status: null,
        loading: false,
        tab: 'key',
        key: '',
        account: '',
        password: '',
        busy: false,
        notice: '',
        error: '',
        showQr: false,
      },
      listeners: [],
      get: function () { return store.state },
      subscribe: function (fn) {
        store.listeners.push(fn)
        return function () { store.listeners = store.listeners.filter(function (l) { return l !== fn }) }
      },
      set: function (patch) {
        store.state = Object.assign({}, store.state, patch)
        store.listeners.slice().forEach(function (fn) { fn() })
      },
    }

    function useStore() {
      var snap = React.useState(store.get)
      React.useEffect(function () {
        return store.subscribe(function () { snap[1](store.get()) })
      }, [])
      return snap[0]
    }

    async function refreshStatus() {
      store.set({ loading: true })
      try {
        var data = await api('status')
        store.set({ status: data, loading: false, error: data.expired ? pageT('expired') : '' })
        return data
      } catch (error) {
        store.set({ loading: false, error: String(error && error.message || error) })
        return null
      }
    }

    function money(value) {
      var number = Number(value) || 0
      return '¥' + number.toFixed(number >= 100 ? 2 : 3)
    }

    function tokens(value) {
      var number = Number(value) || 0
      if (number >= 10000) return (number / 10000).toFixed(1) + ' 万'
      return String(number)
    }

    /* ── 模型写入 ────────────────────────────────────────────────────────── */

    /**
     * 拉平台模型目录 → 存凭据 → 写 llm-pi-ai providers.moli-park。
     *
     * 用户可能已经手动配过「模力公园」provider（同样的 baseURL + MOLI_PARK_API_KEY），
     * 所以这里不整块覆盖：保留已有字段（displayName / api / compat / 已有模型条目），
     * 只把平台目录里缺的模型补进去。没有这个 provider 时才新建。
     */
    async function connectModels() {
      var ctx = runtimeCtx
      if (!ctx || !ctx.remote || !ctx.remote.settings || !ctx.remote.credentials) {
        throw new Error('当前 DSH 版本缺少 remote.settings / remote.credentials')
      }
      var catalog = await api('models')
      var list = Array.isArray(catalog.models) ? catalog.models : []
      if (list.length === 0) throw new Error(pageT('connectNoModel'))

      var view = await readModelNamespace(ctx)
      var existing = view && view.value && view.value.providers ? view.value.providers[MODEL_ROUTE] : null

      var seen = {}
      var models = []
      var push = function (entry) {
        if (!entry || typeof entry !== 'object') return
        if (typeof entry.id !== 'string' || entry.id === '' || seen[entry.id]) return
        seen[entry.id] = true
        models.push(entry)
      }
      var catalogIds = {}
      list.forEach(function (item) { catalogIds[item.id] = true })
      // 平台已下线的模型：只清理插件自己补的裸 { id } 条目，用户手动加过字段的条目原样保留
      if (existing && Array.isArray(existing.models)) {
        existing.models.forEach(function (entry) {
          if (!entry || typeof entry !== 'object') return
          var bare = typeof entry.id === 'string' && Object.keys(entry).length === 1
          if (bare && !catalogIds[entry.id]) return
          push(entry)
        })
      }
      list.forEach(function (item) { push({ id: item.id }) })
      if (models.length === 0) throw new Error(pageT('connectNoModel'))

      var profile = Object.assign({}, existing || {}, {
        displayName: (existing && existing.displayName) || '模力公园',
        apiKeyEnv: (existing && existing.apiKeyEnv) || KEY_REF,
        api: (existing && existing.api) || 'openai-completions',
        baseURL: String(catalog.baseURL || (existing && existing.baseURL) || DEFAULT_BASE + '/v1').replace(/\/+$/, ''),
        models: models,
      })

      var stored = await ctx.remote.credentials.set(profile.apiKeyEnv, catalog.apiKey)
      if (stored && stored.ok === false) {
        throw new Error((stored.error && stored.error.message) || '保存 API Key 失败')
      }

      var response = await ctx.remote.settings.mutate(MODEL_NS,
        [{ op: 'set', path: ['providers', MODEL_ROUTE], value: profile }],
        view && typeof view.revision === 'number' ? view.revision : undefined)
      if (response && response.ok === false) {
        throw new Error((response.error && response.error.message) || '模型配置写入失败')
      }
      if (!existing) markProviderCreated()
      return models.length
    }

    /** 退出登录时移除 platform provider：只移除插件自己建的那个，用户原有的配置不动。 */
    async function removeProvider() {
      var ctx = runtimeCtx
      if (!ctx || !ctx.remote || !ctx.remote.settings) return
      if (!providerCreatedByPlugin()) return
      try {
        var view = await readModelNamespace(ctx)
        await ctx.remote.settings.mutate(MODEL_NS,
          [{ op: 'unset', path: ['providers', MODEL_ROUTE] }],
          view && typeof view.revision === 'number' ? view.revision : undefined)
        clearProviderCreated()
      } catch (error) {
        console.warn('[dsh-molipark-tokens] remove provider failed:', String(error && error.message || error))
      }
    }

    /* ── 视觉 ───────────────────────────────────────────────────────────── */

    function Logo(props) {
      var size = (props && props.size) || 16
      return h('svg', {
        viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': true,
        style: Object.assign({ display: 'block', flex: 'none' }, (props && props.style) || {}),
      },
        h('rect', { width: 64, height: 64, rx: 14, fill: '#050907' }),
        h('circle', { cx: 32, cy: 32, r: 13, fill: '#c9f24d' }),
        h('circle', { cx: 32, cy: 32, r: 5, fill: '#050907' }),
      )
    }

    var inputStyle = {
      height: 32, padding: '0 10px', borderRadius: 7, fontSize: 13,
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-base)', color: 'var(--dsw-alias-label-primary)',
      boxSizing: 'border-box', width: '100%', font: 'inherit',
    }
    var buttonStyle = {
      height: 30, padding: '0 12px', borderRadius: 7, fontSize: 13, cursor: 'pointer',
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-layer-1)', color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
    }
    var primaryStyle = Object.assign({}, buttonStyle, {
      background: '#c9f24d', borderColor: '#c9f24d', color: '#050907', fontWeight: 600,
    })
    var labelStyle = { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' }
    var errorStyle = {
      fontSize: 12, color: 'var(--dsw-alias-label-critical, #d03050)',
      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    }
    var noticeStyle = { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }

    function Field(props) {
      return h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        h('span', { style: labelStyle }, props.label),
        props.children,
      )
    }

    function LinkButton(props) {
      return h('a', {
        href: props.href, target: '_blank', rel: 'noopener noreferrer',
        style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary, #888)', textDecoration: 'underline' },
      }, props.children)
    }

    /* ── 输入框工具行入口 ────────────────────────────────────────────────── */

    function ComposerEntry() {
      var snap = useStore()

      React.useEffect(function () {
        var stopped = false
        api('status').then(function (data) {
          if (stopped) return
          store.set({ status: data, loading: false })
        }).catch(function () { /* 未运行后端时静默 */ })
        return function () { stopped = true }
      }, [snap.open])

      var status = snap.status
      var loggedIn = Boolean(status && status.loggedIn)
      var open = function () {
        store.set({ open: true, notice: '', error: '' })
        refreshStatus()
      }
      return h('button', {
        type: 'button',
        id: 'dsh-molipark-tokens-entry',
        title: pageT('entry'),
        'aria-label': pageT('entry'),
        onClick: open,
        style: {
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
          height: 29, padding: '0 8px', borderRadius: 7, boxSizing: 'border-box',
          border: 'none', background: 'transparent', cursor: 'pointer',
          marginRight: -6, font: 'inherit', fontSize: 13, whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
          color: 'var(--dsw-alias-label-tertiary, #a0a3a8)',
        },
      },
        loggedIn
          ? h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 5 } },
              h(Logo, { size: 16 }),
              h('span', null, money(status.balance_cny)))
          : h('span', {
              style: {
                fontSize: 11, lineHeight: '20px', padding: '0 8px', borderRadius: 999,
                color: '#050907', background: '#c9f24d', fontWeight: 600, letterSpacing: 0.3,
              },
            }, pageT('entryGuest')),
      )
    }

    /* ── 账户弹层 ────────────────────────────────────────────────────────── */

    function AccountPanel() {
      var snap = useStore()
      var status = snap.status || {}
      var loggedIn = Boolean(status.loggedIn)

      React.useEffect(function () {
        if (!snap.open) return
        var onKey = function (event) { if (event.key === 'Escape') store.set({ open: false }) }
        window.addEventListener('keydown', onKey)
        return function () { window.removeEventListener('keydown', onKey) }
      }, [snap.open])

      if (!snap.open) return null

      var close = function () { store.set({ open: false }) }
      var setField = function (name) {
        return function (event) { var patch = {}; patch[name] = event.target.value; store.set(patch) }
      }

      var submitKey = async function () {
        if (snap.busy) return
        store.set({ busy: true, error: '', notice: '' })
        try {
          var data = await api('login-key', { key: snap.key })
          store.set({ status: data, busy: false, key: '', notice: '' })
        } catch (error) {
          store.set({ busy: false, error: String(error && error.message || error) })
        }
      }

      var submitPassword = async function () {
        if (snap.busy) return
        store.set({ busy: true, error: '', notice: '' })
        try {
          var data = await api('login-password', { account: snap.account, password: snap.password })
          store.set({ status: data, busy: false, password: '', notice: '' })
        } catch (error) {
          store.set({ busy: false, error: String(error && error.message || error) })
        }
      }

      var connect = async function () {
        if (snap.busy) return
        store.set({ busy: true, error: '', notice: pageT('connecting') })
        try {
          var count = await connectModels()
          store.set({ busy: false, notice: pageT('connectDone').replace('{n}', String(count)) })
        } catch (error) {
          store.set({ busy: false, notice: '', error: String(error && error.message || error) })
        }
      }

      var logout = async function () {
        if (snap.busy) return
        store.set({ busy: true, error: '', notice: '' })
        await removeProvider()
        try {
          await api('logout')
        } catch (error) { /* best effort */ }
        store.set({ busy: false, status: { ok: true, loggedIn: false }, notice: pageT('loggedOut') })
      }

      var consoleUrl = status.consoleUrl || DEFAULT_BASE + '/console'
      var docsUrl = status.docsUrl || DEFAULT_BASE + '/docs'
      var qrUrl = status.qrUrl || DEFAULT_BASE + '/assets/support-qr.png'

      var body
      if (loggedIn) {
        var user = status.user || {}
        var today = status.today || {}
        var low = Number(status.balance_cny) <= 0.5
        body = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 } },
            h('div', { style: { fontSize: 13, fontWeight: 600 } }, user.nickname || user.display_name || user.phone || user.email || '已登录'),
            h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-tertiary, #a0a3a8)' } },
              status.mode === 'session' ? pageT('sessionMode') : pageT('keyMode')),
          ),
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8 } },
            h('span', { style: { fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums' } }, money(status.balance_cny)),
            low ? h('span', { style: { fontSize: 11, color: '#d03050' } }, pageT('lowBalance')) : null,
          ),
          h('div', { style: { display: 'flex', gap: 12, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
            h('span', null, pageT('todayCalls') + ' ' + (Number(today.calls) || 0)),
            h('span', null, pageT('todayTokens') + ' ' + tokens(today.tokens)),
            h('span', null, pageT('todayCost') + ' ' + money(today.cost_cny)),
          ),
          h('div', { style: { display: 'flex', gap: 8 } },
            h('button', {
              type: 'button',
              disabled: snap.busy,
              style: Object.assign({}, primaryStyle, { flex: '1 1 auto', opacity: snap.busy ? 0.6 : 1 }),
              onClick: connect,
            }, snap.busy ? pageT('connecting') : pageT('connect')),
            h('button', {
              type: 'button',
              style: buttonStyle,
              onClick: function () { refreshStatus() },
            }, pageT('refresh')),
          ),
          h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
            h('button', {
              type: 'button',
              style: buttonStyle,
              onClick: function () { store.set({ showQr: !snap.showQr }) },
            }, pageT('recharge')),
            h(LinkButton, { href: consoleUrl }, pageT('openConsole')),
            h(LinkButton, { href: docsUrl }, pageT('openDocs')),
            h('span', { style: { flex: '1 1 auto' } }),
            h('button', {
              type: 'button',
              style: Object.assign({}, buttonStyle, { fontSize: 12, padding: '0 8px' }),
              onClick: logout,
            }, pageT('logout')),
          ),
          snap.showQr
            ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' } },
                h('div', { style: labelStyle }, pageT('rechargeTitle')),
                h('img', {
                  src: qrUrl, alt: pageT('rechargeTitle'),
                  style: { width: 168, height: 168, objectFit: 'contain', borderRadius: 8, background: '#fff' },
                }),
                h('div', { style: noticeStyle }, pageT('rechargeHint')),
              )
            : null,
        )
      } else {
        var isKey = snap.tab !== 'password'
        body = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h('div', { style: { display: 'flex', gap: 6 } },
            h('button', {
              type: 'button',
              style: Object.assign({}, buttonStyle, isKey ? { borderColor: '#c9f24d', fontWeight: 600 } : {}),
              onClick: function () { store.set({ tab: 'key', error: '' }) },
            }, pageT('tabKey')),
            h('button', {
              type: 'button',
              style: Object.assign({}, buttonStyle, !isKey ? { borderColor: '#c9f24d', fontWeight: 600 } : {}),
              onClick: function () { store.set({ tab: 'password', error: '' }) },
            }, pageT('tabPassword')),
          ),
          isKey
            ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                h(Field, { label: pageT('keyLabel') },
                  h('input', {
                    type: 'password', autoComplete: 'off', spellCheck: false,
                    placeholder: pageT('keyPlaceholder'), value: snap.key,
                    style: inputStyle, onChange: setField('key'),
                    onKeyDown: function (event) { if (event.key === 'Enter') submitKey() },
                  }),
                ),
                h('button', {
                  type: 'button', disabled: snap.busy,
                  style: Object.assign({}, primaryStyle, { opacity: snap.busy ? 0.6 : 1 }),
                  onClick: submitKey,
                }, pageT('keySubmit')),
                h('div', { style: noticeStyle }, pageT('keyHint')),
              )
            : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                h(Field, { label: pageT('accountLabel') },
                  h('input', {
                    type: 'text', autoComplete: 'username', spellCheck: false,
                    value: snap.account, style: inputStyle, onChange: setField('account'),
                  }),
                ),
                h(Field, { label: pageT('passwordLabel') },
                  h('input', {
                    type: 'password', autoComplete: 'current-password',
                    value: snap.password, style: inputStyle, onChange: setField('password'),
                    onKeyDown: function (event) { if (event.key === 'Enter') submitPassword() },
                  }),
                ),
                h('button', {
                  type: 'button', disabled: snap.busy,
                  style: Object.assign({}, primaryStyle, { opacity: snap.busy ? 0.6 : 1 }),
                  onClick: submitPassword,
                }, pageT('passwordSubmit')),
                h('div', { style: noticeStyle }, pageT('loginHint')),
              ),
          h('div', { style: { display: 'flex', gap: 10 } },
            h(LinkButton, { href: consoleUrl }, pageT('openConsole')),
            h(LinkButton, { href: docsUrl }, pageT('openDocs')),
          ),
        )
      }

      return h('div', { style: { position: 'fixed', inset: 0, zIndex: 2400 } },
        h('div', { style: { position: 'fixed', inset: 0 }, onClick: close }),
        h('div', {
          onClick: function (event) { event.stopPropagation() },
          style: {
            position: 'fixed', right: 16, bottom: 96, width: 320, maxWidth: 'calc(100vw - 16px)',
            maxHeight: 'calc(100vh - 140px)', overflow: 'auto',
            background: 'var(--dsw-menu-surface-fill, var(--dsw-alias-bg-layer-1))',
            color: 'var(--dsw-alias-label-primary)',
            borderRadius: 12, padding: 14,
            border: '1px solid var(--dsw-alias-border-l1)',
            boxShadow: 'var(--dsw-elevation-prominent, 0 8px 28px rgba(0,0,0,.18))',
            display: 'flex', flexDirection: 'column', gap: 10,
          },
        },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
            h(Logo, { size: 18 }),
            h('span', { style: { fontSize: 14, fontWeight: 600 } }, pageT('title')),
            h('span', { style: { flex: '1 1 auto' } }),
            h('button', {
              type: 'button', 'aria-label': pageT('close'),
              onClick: close,
              style: { border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16, lineHeight: 1, color: 'var(--dsw-alias-label-secondary)' },
            }, '×'),
          ),
          snap.loading && !status.loggedIn ? h('div', { style: noticeStyle }, pageT('loading')) : null,
          body,
          snap.error ? h('div', { style: errorStyle }, snap.error) : null,
          snap.notice ? h('div', { style: noticeStyle }, snap.notice) : null,
        ),
      )
    }

    // ======================================================================
    return {
      name: 'dsh-molipark-tokens',
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.credentials'],
      apply: function (ctx) {
        runtimeCtx = ctx

        ctx.effect(function () {
          return ctx.locale.register(NS, { zh: zh, en: en })
        }, 'dsh-molipark-tokens: dictionaries')

        var bound = (ctx.locale && typeof ctx.locale.bind === 'function')
          ? ctx.locale.bind(NS)
          : function (key) { return zh[key] != null ? zh[key] : (en[key] != null ? en[key] : key) }
        pageT = bound

        ctx.slots.inject('conversation.input.right', function () {
          return ctx.slots.register({
            name: 'conversation.input.right',
            id: 'dsh-molipark-tokens-entry',
            order: 0,
            locale: NS,
          }, ComposerEntry)
        })

        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'dsh-molipark-tokens-account',
            locale: NS,
          }, AccountPanel)
        })

        if (typeof window !== 'undefined') {
          window.__MOLIPARK__ = { store: store, api: api, connectModels: connectModels }
        }
      },
    }
  },
})
