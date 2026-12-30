/*
 * @Author: czy0729
 * @Date: 2026-05-17 04:42:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 01:49:41
 */
const path = require('path')

// 本文件位于 jest/ 子目录, mock 注册需以项目根目录为基准解析
const mockRootDir = path.resolve(__dirname, '..')

// react-test-renderer 在 React 19 已弃用, RNTL 与存量 harness 仍在使用; 只过滤该条, 其余错误照常输出
// 直接赋值而非 jest.spyOn: spy 会被用例里的 restoreAllMocks 撤销
const originalConsoleError = console.error
if (!originalConsoleError.__rtlFiltered) {
  const filteredConsoleError = (...args) => {
    if (String(args[0]).includes('react-test-renderer is deprecated')) return
    originalConsoleError(...args)
  }
  filteredConsoleError.__rtlFiltered = true
  console.error = filteredConsoleError
}

// 全局 mock，避免每个测试文件重复声明
jest.mock('expo-asset', () => ({}))
jest.mock('expo-constants', () => ({
  appOwnership: 'expo',
  statusBarHeight: 0,
  getWebViewUserAgentAsync: jest.fn()
}))
jest.mock('expo-haptics', () => ({}))
// 覆盖真实 expo-device: 其副作用加载 expo/build/Expo.fx 需要 RN 的 ErrorUtils 全局, node 环境没有;
// 字段覆盖 src/constants/env.ts 与 home/v2 store 的全部读取
jest.mock('expo-device', () => ({
  brand: 'test',
  deviceYearClass: 2026,
  modelId: 'test',
  modelName: 'test',
  osVersion: '1.0'
}))
// 'mobx' 不再全局 mock: 它经 moduleNameMapper 指向自研 facade (真值 re-export),
// mock 会拦截 facade 本体, 测试拿到的将是空壳而不是自研实现
jest.mock('@constants/device', () => ({
  WEB: false
}))

// 完整覆盖 src/utils/dev 全部导出, 测试文件无需再局部 mock;
// createLogger 走真实实现 (与生产同步), 只把底层 logger 的 7 个方法换成 spy 拦截输出
jest.doMock(mockRootDir + '/src/utils/dev', () => {
  const actual = jest.requireActual(mockRootDir + '/src/utils/dev/logger')
  const { logger, createLogger } = actual
  const names = ['log', 'info', 'success', 'warn', 'error', 'yellow', 'purple']
  names.forEach(name => {
    if (!jest.isMockFunction(logger[name])) jest.spyOn(logger, name).mockImplementation(() => {})
  })

  return {
    __esModule: true,
    globalLog: jest.fn(),
    globalWarn: jest.fn(),
    rerender: jest.fn(),
    r: jest.fn(),
    rc: (_parent, name) => String(name),
    now: () => '00:00:00',
    ll: jest.fn(),
    log: jest.fn(),
    fill: (str = '') => String(str),
    logger,
    isTestEnv: () => true,
    createLogger
  }
})

// 注意: 本替身的 cheerio 与 src/utils/thirdParty/html/parse.ts 不同参 (不传 removeCF / decodeEntities),
// 断言 cHtml、文本实体这类结果时会与生产不一致; 需要生产口径的用例可局部覆盖 @utils 并接回真实门面
// (写法参考 src/stores/calendar/__tests__/common.test.ts)
jest.mock(
  '@utils',
  () => {
    const { resolveEngine } = require(mockRootDir + '/src/utils/thirdParty/html/engines')
    const cheerio = target => {
      const $ = resolveEngine()
      return typeof target === 'string' ? $.load(target) : $(target)
    }
    const { lastDate, relativeEnToEpoch, relativeToEpoch } = require(mockRootDir +
      '/src/utils/utils/relative-time')
    const { t2s } = require(mockRootDir + '/src/utils/thirdParty/cn-char')
    const { htmlMatch } = require(mockRootDir + '/src/utils/thirdParty/html/match')
    const { getFormhash } = require(mockRootDir + '/src/utils/thirdParty/html/formhash')
    const { cEach, cPagination, cText, HTMLDecode } = require(mockRootDir +
      '/src/utils/thirdParty/html/parse')
    const { decodeEntitiesLoose } = require(mockRootDir + '/src/utils/thirdParty/html/decode-loose')
    const { removeHTMLTag, HTMLTrim } = require(mockRootDir + '/src/utils/thirdParty/html/tag')
    const { asc, desc } = require(mockRootDir + '/src/utils/utils/sort')
    const { clamp, createItemKey, safeObject, titleCase, trim } = require(mockRootDir +
      '/src/utils/utils/base')
    // date 为真实实现 (格式化算术需与生产一致); getTimestamp 仍为固定值, 二者时间源不同, 勿在同一断言混用
    const { date } = require(mockRootDir + '/src/utils/thirdParty/date')
    const { getAdaptiveFontSize } = require(mockRootDir + '/src/utils/app/font-size')
    const { matchAvatar, matchUserId } = require(mockRootDir + '/src/utils/match')
    // postTask 接真实实现 (scheduler 守卫已改为先判 typeof window, node 环境走 setTimeout 回退);
    // 消费方: stores/ds.ts 走 '@utils' barrel, utils/track 与 utils/app/user 走 '../scheduler' 真实模块
    const { postTask } = require(mockRootDir + '/src/utils/scheduler')

    // freeze / cnjp / getOnAir 真实实现依赖 store 设置或 toLocal, 保持语义等价的简化实现
    function freeze(val) {
      return Object.freeze(val)
    }
    function getOnAir(onAir, onAirUser) {
      function getSafeValue(key, ...sources) {
        for (const s of sources) {
          if (s?.[key] !== undefined && s[key] !== '') return s[key]
        }
        return undefined
      }
      function isNull(v) {
        return v === undefined || v === '' || v === null
      }
      const timeJP = getSafeValue('timeJP', onAir, onAirUser)
      const timeCN = getSafeValue('timeCN', onAir, onAirUser)
      const time = isNull(timeCN) ? timeJP : timeCN
      const weekDayJP = getSafeValue('weekDayJP', onAir, onAirUser)
      const weekDayCN = getSafeValue('weekDayCN', onAir, onAirUser)
      const weekDay = isNull(weekDayCN) ? weekDayJP : weekDayCN
      const isOnair = !!(weekDay !== undefined && weekDay !== '' && (timeCN || timeJP))
      const h = typeof time === 'string' ? time.slice(0, 2) : ''
      const m = typeof time === 'string' ? time.slice(2, 4) : ''
      const isCustom = !!onAirUser?._loaded
      return { weekDay, h, m, isOnair, isExist: weekDay !== undefined && weekDay !== '', isCustom }
    }

    // 上限裁剪工具无运行时依赖, 接真实实现
    const { ensureArrayLimit, ensureCacheLimit, ensureRecordLimit } = require(mockRootDir +
      '/src/utils/cache')

    // stl 的「同一组引用复用同一数组」会影响 memo/props 判定, 与生产实现保持一致
    const stlCacheRoot = { next: new WeakMap() }
    function getStlCombo(styles) {
      let node = stlCacheRoot
      for (const style of styles) {
        if (!style || typeof style !== 'object') return styles.slice()

        let next = node.next.get(style)
        if (!next) {
          next = { next: new WeakMap() }
          node.next.set(style, next)
        }

        node = next
      }

      if (!node.value) node.value = styles.slice()
      return node.value
    }
    function stl(...styles) {
      const filteredStyles = styles.filter(Boolean)
      if (filteredStyles.length === 1) return filteredStyles[0]
      if (!filteredStyles.length) return filteredStyles

      return getStlCombo(filteredStyles)
    }

    // 收藏动作映射为纯函数, 直接照搬生产实现避免测试拿到 undefined
    function getAction(typeCn) {
      if (typeCn === '书籍') return '读'
      if (typeCn === '游戏') return '玩'
      if (typeCn === '音乐') return '听'
      return '看'
    }

    // node 环境无 UI 线程与原生调度队列, 同步执行保持调用语义
    function scheduleOnRN(fn, ...args) {
      fn(...args)
    }
    function scheduleOnUI(fn, ...args) {
      fn(...args)
    }

    return {
      asc,
      desc,
      cData: ($el, key) => $el.attr(key) || '',
      cFind: ($el, selector, index = 0) =>
        index === 'last' ? $el.find(selector).last() : $el.find(selector).eq(index),
      cHas: $el => $el.length > 0,
      cHasClass: ($el, className) => $el.hasClass(className),
      cHtml: $el => $el.html() || '',
      cEach,
      cMap: ($el, callback) =>
        $el
          .map((index, element) => callback(cheerio(element), index))
          .get()
          .filter(Boolean),
      cParse: (html, start, end) => cheerio(htmlMatch(html, start, end)),
      cText,
      cPagination,
      cheerio,
      getFormhash,
      htmlMatch,
      getCoverSmall: (str = '') => str || '',
      getCoverMedium: src => src,
      getCover400: src => src,
      getTimestamp: () => 1000000,
      postTask,
      date,
      clamp,
      createItemKey,
      getAdaptiveFontSize,
      navigationReference: jest.fn(),
      HTMLDecode,
      decodeHTMLEntities: decodeEntitiesLoose,
      removeHTMLTag,
      cnjp: (cn, jp) => cn || jp || '',
      t2s,
      HTMLTrim,
      matchAvatar,
      matchUserId,
      lastDate,
      relativeToEpoch,
      relativeEnToEpoch,
      safeObject,
      freeze,
      stl,
      getAction,
      scheduleOnRN,
      scheduleOnUI,
      ensureArrayLimit,
      ensureCacheLimit,
      ensureRecordLimit,
      getOnAir,
      findLastIndex: () => -1,
      getPinYinFilterValue: () => '',
      x18: () => false,
      trim,
      feedback: jest.fn(),
      getStorage: jest.fn(),
      setStorage: jest.fn(),
      titleCase,
      // UI 副作用在 node 环境无渲染目标, 以空函数占位
      info: jest.fn(),
      loading: jest.fn(),
      confirm: jest.fn(),
      confirmDanger: jest.fn(),
      alert: jest.fn(),
      copy: jest.fn(),
      appNavigate: jest.fn()
    }
  },
  { virtual: true }
)

jest.mock(
  '@utils/fetch',
  () => ({
    fetchHTML: jest.fn(),
    baiduTranslate: jest.fn(),
    t: jest.fn()
  }),
  { virtual: true }
)

// 不用 virtual: true: 生产代码存在 '../proxy' 相对导入, virtual 按 specifier 字面量注册会漏拦
jest.mock('@utils/proxy', () => {
  // set-cookie 系 (含 pickSetCookie) 全部接真实实现, 避免真实 pickSetCookie 内部互调与空 mock
  // 交叉断言产生混合口径; set-cookie.ts 无运行时依赖
  const {
    parseSetCookieHeader,
    parseSetCookieItems,
    normalizeSetCookie,
    pickSetCookie
  } = require(mockRootDir + '/src/utils/proxy/set-cookie')
  const { addWorkerLog } = require(mockRootDir + '/src/utils/proxy/worker-log')

  return {
    applyProxy: jest.fn(url => url),
    logProxy: jest.fn(),
    applyProxyToAxiosConfig: jest.fn(config => config),
    axiosWithProxy: jest.fn(),
    axiosWithProxyRedirect: jest.fn(),
    applyLainProxy: jest.fn(url => url),
    // 归一化默认 identity (语义等价于"直连不改写"), 并非真实实现:
    // 需要验证真实归一化行为的用例, 请在测试文件内局部覆盖 @utils/proxy 并配合
    // jest.requireActual('@utils/proxy/normalize') 取真实实现 (参考
    // src/components/image/__tests__/utils.test.ts), 否则会出现"测试通过但实际未归一化"
    normalizeLainImageUrl: jest.fn(url => url),
    isTrustedImageDomain: jest.fn(() => false),
    restoreNativeUrl: jest.fn(url => url),
    parseSetCookieHeader,
    parseSetCookieItems,
    normalizeSetCookie,
    parseOAuthCode: jest.fn(() => ''),
    getRedirectFromHeaders: jest.fn(() => ''),
    getRedirectFromBody: jest.fn(() => ''),
    getRedirectFromXhr: jest.fn(() => ''),
    getProxyImageHeaders: jest.fn(() => ({})),
    pickSetCookie,
    addWorkerLog,
    // 默认直连: 组件测试下不做任何改写
    getProxyStrategy: jest.fn(() => ({
      disabled: true,
      ech: false,
      enabled: false,
      supporter: false,
      host: '',
      apiHost: '',
      lainHost: '',
      secret: '',
      lainSecret: '',
      rewriteHeaders: false
    }))
  }
})

// 不用 virtual: true: virtual 按 specifier 字面量注册, 生产代码里 '../async' 等相对导入
// 拦截不到; 走真实解析路径注册后, 测试文件的局部 jest.mock('@utils/async') 才能覆盖到间接导入
jest.mock('@utils/async', () => ({
  // 兜底返回空对象: 调用方存在顶层解构 (如 request 的 accessToken), undefined 会直接 TypeError;
  // 需要具体字段的用例在测试内 mockReturnValue 覆盖
  syncUserStore: jest.fn(() => ({})),
  syncThemeStore: jest.fn(() => ({})),
  syncSystemStore: jest.fn(() => ({})),
  syncUIStore: jest.fn(() => ({})),
  syncRakuenStore: jest.fn(() => ({})),
  // 与真实实现一致: 对应设置关闭 (默认) 时恒等, 非字符串原样返回; 开关经 __mockStoreState__ 控制
  syncS2T: str =>
    typeof str === 'string' && global.__mockStoreState__?.s2t
      ? require(mockRootDir + '/src/utils/thirdParty/open-cc').s2t(str)
      : str,
  syncSpacing: str =>
    typeof str === 'string' && global.__mockStoreState__?.spacing
      ? require(mockRootDir + '/src/utils/thirdParty/pangu-lite').spacing(str)
      : str
}))

// 未复刻真实 barrel 的 Axios.defaults.timeout = 8000 副作用; 需要真实请求语义的用例 (如 request.test) 局部覆盖
jest.mock('@utils/thirdParty', () => ({ axios: jest.fn() }))

// 同时提供 default 与命名导出, constants/cdn/ds.ts 等消费方使用 import { get } 命名导入;
// 返回 JSON 字符串 '[]', 兼容 constants/model/news.ts 的 JSON.parse(get(...)) 用法
jest.mock('@utils/thirdParty/crypto', () => ({
  __esModule: true,
  default: { get: () => '[]', set: () => '' },
  get: () => '[]',
  set: () => ''
}))

jest.mock('@assets/json', () => ({ loadJSON: jest.fn() }))

jest.mock(
  '@stores',
  () => {
    // mutable cell for dynamic homeSortSink / uiStore.isScrolling / systemStore.setting.s2t
    const state = {
      homeSortSink: false,
      isScrolling: false,
      s2t: false,
      spacing: false,
      myUserId: undefined,
      myId: undefined,
      catalogDetail: { _loaded: false, list: [] },
      catalogDetailFromOSS: { _loaded: false, total: 0, list: [] }
    }
    global.__mockStoreState__ = state
    return {
      systemStore: {
        setting: {
          homeSorting: '',
          get homeSortSink() {
            return global.__mockStoreState__.homeSortSink
          },
          get s2t() {
            return global.__mockStoreState__.s2t
          },
          get spacing() {
            return global.__mockStoreState__.spacing
          }
        }
      },
      uiStore: {
        get isScrolling() {
          return global.__mockStoreState__.isScrolling
        },
        setScrolling: jest.fn()
      },
      userStore: {
        userProgress: () => ({}),
        get myUserId() {
          return global.__mockStoreState__.myUserId
        },
        get myId() {
          return global.__mockStoreState__.myId
        }
      },
      discoveryStore: {
        catalogDetail: () => global.__mockStoreState__.catalogDetail,
        catalogDetailFromOSS: () => global.__mockStoreState__.catalogDetailFromOSS
      },
      _: {
        r: v => v,
        window: { width: 375, height: 812 },
        // 与 src/stores/theme/action.ts 真实实现语义一致 (测试环境 PAD 未定义恒为手机)
        device: (mobileValue, padValue) => mobileValue,
        // 与 src/stores/theme/computed.ts 一致: create 即 StyleSheet.create
        create: styles => styles,
        // 测试环境默认浅色; popover 的安卓系统菜单用它决定原生深浅主题
        isDark: false,
        // 与 src/stores/theme/computed.ts 一致: 开启内置字体时返回 rhrm
        fontFamily: 'rhrm',
        absoluteFill: {
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0
        }
      }
    }
  },
  { virtual: true }
)

jest.mock(
  '@src/screens/user/origin-setting/utils',
  () => ({
    getOriginConfig: jest.fn()
  }),
  { virtual: true }
)

jest.mock(
  '@constants',
  () => {
    // MODEL_SUBJECT_TYPE 接真实实现: stores/user/init.ts 等在模块顶层调用 .getLabel, 需与生产一致
    const { MODEL_SUBJECT_TYPE } = require(mockRootDir + '/src/constants/model/subject')
    // 真实 setting 字典 + 发现页菜单: system store init 在模块顶层消费全部 MODEL_SETTING_* 与 MENU_MAP
    const settingModel = require(mockRootDir + '/src/constants/model/setting')
    const { MENU_MAP } = require(mockRootDir + '/src/constants/data/menu')
    const model = label => ({
      getValue: () => label
    })
    // 与 src/constants/model/utils.ts 的 Model 语义一致
    const model2 = data => ({
      getLabel: value => data.find(i => i.value == value || i.title == value)?.label || false,
      getValue: label => data.find(i => i.label == label || i.title == label)?.value || false,
      getTitle: label => data.find(i => i.label == label || i.value == label)?.title || false
    })
    return {
      HOST: 'https://bgm.tv',
      HOST_IMAGE: '//lain.bgm.tv',
      HOST_WRAPPED: 'https://wrapped.bgmstat.us',
      H: 60 * 60,
      HOST_CDN_AVATAR: 'https://cdn.example.com',
      IMG_AVATAR_DEFAULT: 'IMG_AVATAR_DEFAULT',
      IMG_DEFAULT: 'IMG_DEFAULT',
      UA: 'UA',
      URL_DEFAULT_AVATAR: '/icon.jpg',
      URL_DEFAULT_MONO: '/info_only.png',
      LIST_EMPTY: { list: [], pagination: { page: 0, pageTotal: 0 } },
      FROZEN_FN: () => {},

      // 通用「菜单动作文案 → 图标」映射 (空表即单测不派生图标)
      MENU_ICONS: {},

      // 危险动作「菜单文案 → 文字颜色类型」映射 (空表即单测不派生颜色)
      MENU_TYPES: {},
      LIKE_TYPE_RAKUEN: 8,
      LIKE_TYPE_TIMELINE: 40,
      LIKE_TYPE_SAY: 50,
      MODEL_SUBJECT_TYPE,
      MENU_MAP,
      ...settingModel,
      // 测试固定按非 iOS 口径 (与 '@constants/device' 的 WEB:false 对齐); 真实 env.IOS 在 iOS 下为 true
      WEB: false,
      IOS: false,
      MODEL_COLLECTION_STATUS: model2([
        { label: '想看', value: 'wish', title: '1' },
        { label: '看过', value: 'collect', title: '2' },
        { label: '在看', value: 'do', title: '3' },
        { label: '搁置', value: 'on_hold', title: '4' },
        { label: '抛弃', value: 'dropped', title: '5' }
      ]),
      MODEL_BIG_EMOJI_SIZE: model('中'),
      MODEL_RAKUEN_AUTO_LOAD_IMAGE: model('0.2m'),
      MODEL_RAKUEN_NEW_FLOOR_STYLE: model('角标'),
      MODEL_RAKUEN_SCOPE: model('全局聚合'),
      MODEL_RAKUEN_SCROLL_DIRECTION: model('右侧'),
      MODEL_RAKUEN_TYPE: model('全部'),
      D: 86400,
      D3: 259200,
      D7: 604800,

      // DogeCloud 资源域: 真实值为运行时解密 (constants/cdn/ds.ts), 测试用固定串;
      // user-setting/fixedRemote 等 UI 映射只做拼接, 依赖 mock 值自洽断言
      HOST_DOGE: 'https://doge.test',
      HOST_DOGE_CDN: 'https://doge-cdn.test',
      URL_PKG_JQUERY: 'https://unpkg.com/jquery@3.6.0/dist/jquery.min.js',

      // 目录条目类型计数表 (item/catalog 的类型统计与埋点用)
      DATA_CATALOG_TYPE_MAP: {
        anime: '动画',
        book: '书籍',
        music: '音乐',
        game: '游戏',
        real: '三次元',
        character: '角色',
        person: '人物',
        topic: '小组',
        blog: '日志',
        ep: '章节'
      },

      // barrel 导出的埋点事件表; 消费方 (web-view log detail 等) 会在模块顶层
      // 对它做 Object.entries, 缺失会得到 undefined 并抛错, 故提供空对象兜底
      EVENTS: {}
    }
  },
  { virtual: true }
)
