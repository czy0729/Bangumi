/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 21:52:00
 */
import { getSupporterConfig } from '@utils/kv/worker'
import { getProxyStrategy } from '@utils/proxy'
import {
  getWrappedImageUrl,
  getWrappedInjectedJavaScript,
  getWrappedYear,
  normalizeWrappedUrl,
  transformWrappedHTML
} from '../'

jest.mock('@utils/proxy', () => ({
  getProxyStrategy: jest.fn()
}))

jest.mock('@utils/kv/worker', () => ({
  getSupporterConfig: jest.fn()
}))

jest.mock('@utils/thirdParty/crypto', () => ({
  __esModule: true,
  default: { get: () => '[]', set: () => '' },
  get: () => '[]',
  set: () => '',
  hmacSHA256: jest.fn(() => '0123456789abcdef')
}))

const mockedStrategy = getProxyStrategy as jest.Mock
const mockedConfig = getSupporterConfig as jest.Mock

beforeEach(() => {
  mockedStrategy.mockReturnValue({ disabled: false, ech: false })
  mockedConfig.mockReturnValue({
    host: '',
    secret: '',
    lainHost: 'https://proxy.example.test',
    lainSecret: 'secret'
  })
})

describe('wrapped 通用地址处理', () => {
  it('规范化地址用于比较', () => {
    expect(normalizeWrappedUrl('HTTPS://Wrapped.BGMStat.us/2026/u/1/#x')).toBe(
      'https://wrapped.bgmstat.us/2026/u/1'
    )
    expect(normalizeWrappedUrl('https://wrapped.bgmstat.us/')).toBe('https://wrapped.bgmstat.us/')
    expect(normalizeWrappedUrl('https://wrapped.bgmstat.us/2026/?user=1')).toBe(
      'https://wrapped.bgmstat.us/2026?user=1'
    )
  })

  it('从 wrapped 路径提取年份', () => {
    expect(getWrappedYear('https://wrapped.bgmstat.us/2026/u/1', '2026')).toBe('2026')
    expect(getWrappedYear('https://wrapped.bgmstat.us/2025/u/1', '2026')).toBe('2025')
    expect(getWrappedYear('https://wrapped.bgmstat.us/', '2026')).toBe('2026')
  })
})

describe('图片代理改写', () => {
  it('非直连模式改写 lain 与 bgm.tv/img 图片', () => {
    expect(getWrappedImageUrl('https://lain.bgm.tv/r/200/pic/cover/l/1.jpg')).toBe(
      'https://proxy.example.test/wrapped/lain/r/200/pic/cover/l/1.jpg?v=0123456789abcdef'
    )
    expect(getWrappedImageUrl('https://bgm.tv/img/smiles/tv/15.gif')).toBe(
      'https://proxy.example.test/wrapped/bgm/img/smiles/tv/15.gif?v=0123456789abcdef'
    )
    expect(getWrappedImageUrl('https://lain.bangumi.tv/r/200/pic/cover/l/1.jpg')).toBe(
      'https://proxy.example.test/wrapped/lain/r/200/pic/cover/l/1.jpg?v=0123456789abcdef'
    )
    expect(getWrappedImageUrl('https://www.bgm.tv/img/smiles/tv/15.gif')).toBe(
      'https://proxy.example.test/wrapped/bgm/img/smiles/tv/15.gif?v=0123456789abcdef'
    )
    expect(getWrappedImageUrl('https://lsky.ry.mk/i/1.webp')).toBe('https://lsky.ry.mk/i/1.webp')
    expect(getWrappedImageUrl('https://lain.bgm.tv/icon/user/avatar/1.jpg')).toBe(
      'https://lain.bgm.tv/icon/user/avatar/1.jpg'
    )
    expect(getWrappedImageUrl('https://lain.bgm.tv/pic/cover/l/%2e%2e/a.jpg')).toBe(
      'https://lain.bgm.tv/pic/cover/l/%2e%2e/a.jpg'
    )
    expect(getWrappedImageUrl('https://bgm.tv/user/10001')).toBe('https://bgm.tv/user/10001')
  })

  it('直连模式不改写', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: false })
    expect(getWrappedImageUrl('https://lain.bgm.tv/pic/cover/l/1.jpg')).toBe(
      'https://lain.bgm.tv/pic/cover/l/1.jpg'
    )
  })

  it('ECH 模式同样改写', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: true })
    expect(getWrappedImageUrl('https://lain.bgm.tv/pic/cover/l/1.jpg')).toBe(
      'https://proxy.example.test/wrapped/lain/pic/cover/l/1.jpg?v=0123456789abcdef'
    )
  })

  it('非直连但未配置内置节点时原样返回', () => {
    mockedConfig.mockReturnValue({ host: '', secret: '', lainHost: '', lainSecret: '' })
    expect(getWrappedImageUrl('https://lain.bgm.tv/pic/cover/l/1.jpg')).toBe(
      'https://lain.bgm.tv/pic/cover/l/1.jpg'
    )
  })

  it('非直连统一使用作者内置节点而非用户自定义节点', () => {
    mockedConfig.mockReturnValue({
      host: 'https://user-worker.example',
      secret: 'user-secret',
      lainHost: 'https://proxy.example.test',
      lainSecret: 'secret'
    })
    expect(getWrappedImageUrl('https://lain.bgm.tv/pic/cover/l/1.jpg')).toBe(
      'https://proxy.example.test/wrapped/lain/pic/cover/l/1.jpg?v=0123456789abcdef'
    )
  })
})

describe('HTML 转换', () => {
  it('改写图片并保留站内链接与其它图源', () => {
    const html = transformWrappedHTML(
      [
        '<img src="https://lain.bgm.tv/r/200/pic/cover/l/1.jpg" data-fallback="cover">',
        '<img src="https://bgm.tv/img/smiles/tv/15.gif">',
        '<img src="https://lsky.ry.mk/i/1.webp">',
        '<a href="https://bgm.tv/subject/1" target="_blank">go</a>'
      ].join('')
    )

    expect(html).toContain(
      'data-wrapped-lazy="https://proxy.example.test/wrapped/lain/r/200/pic/cover/l/1.jpg?v=0123456789abcdef"'
    )
    expect(html).toContain(
      'data-wrapped-lazy="https://proxy.example.test/wrapped/bgm/img/smiles/tv/15.gif?v=0123456789abcdef"'
    )
    expect(html).toContain('data-wrapped-lazy="https://lsky.ry.mk/i/1.webp"')
    expect(html).toContain('href="https://bgm.tv/subject/1"')
    expect(html).not.toContain('data-fallback="cover"')
    expect(html).toContain('<script>')
  })

  it('直连模式注入脚本关闭图片接管', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: false })
    expect(getWrappedInjectedJavaScript()).toContain('var enabled = false;')
  })

  it('非直连但未配置内置节点时脚本同样关闭图片接管', () => {
    mockedConfig.mockReturnValue({ host: '', secret: '', lainHost: '', lainSecret: '' })
    expect(getWrappedInjectedJavaScript()).toContain('var enabled = false;')
  })

  it('未改写的图片保留 data-fallback', () => {
    const html = transformWrappedHTML(
      '<img src="https://lain.bgm.tv/icon/user/avatar/1.jpg" data-fallback="avatar">'
    )
    expect(html).toContain('data-wrapped-lazy="https://lain.bgm.tv/icon/user/avatar/1.jpg"')
    expect(html).toContain('data-fallback="avatar"')
  })

  it('没有 body 结束标签时脚本直接追加', () => {
    const html = transformWrappedHTML('<img src="https://lain.bgm.tv/pic/cover/l/1.jpg">')
    expect(html.endsWith('</script>')).toBe(true)
    expect(html).toContain('wrapped/lain/pic/cover/l/1.jpg?v=0123456789abcdef')
  })

  it('有大写 body 时按函数替换, 不被脚本中的 $ 破坏', () => {
    const html = transformWrappedHTML('<div>a</div></BODY>')
    expect(html).toContain('<script>')
    expect(html.endsWith('</script></body>')).toBe(true)
    expect(html).toContain('function isAllowedPicPath(path)')
  })

  it('改写扩展域名的图片地址', () => {
    const html = transformWrappedHTML(
      '<img src="https://lain.bangumi.tv/r/200/pic/cover/l/1.jpg">' +
        '<img src="https://www.bgm.tv/img/smiles/tv/15.gif">' +
        '<img src="https://chii.in/img/smiles/tv/15.gif">'
    )
    expect(html).toContain('/wrapped/lain/r/200/pic/cover/l/1.jpg?v=0123456789abcdef')
    expect(html).toContain('/wrapped/bgm/img/smiles/tv/15.gif?v=0123456789abcdef')
  })

  it('不误匹配属性值中的 src= 且注入脚本语法有效', () => {
    const html = transformWrappedHTML('<img alt="see src=x" src="https://lsky.ry.mk/i/1.webp">')
    expect(html).toContain('alt="see src=x"')
    expect(html).toContain('data-wrapped-lazy="https://lsky.ry.mk/i/1.webp"')
    expect(html).not.toContain('data-wrapped-lazy="x"')
    expect(() => new Function(getWrappedInjectedJavaScript())).not.toThrow()
  })

  it('注入脚本包含点击拦截、图片与主题逻辑及严格路径判断', () => {
    const script = getWrappedInjectedJavaScript()
    expect(script).toContain('addEventListener("click"')
    expect(script).toContain('post("onclick"')
    expect(script).toContain('post("navigate"')
    expect(script).toContain('function anchorPayload(anchor, href)')
    expect(script).toContain('function isAllowedPicPath(path)')
    expect(script).toContain('function isAllowedBgmPath(path)')
    expect(script).toContain('post("theme"')
    expect(script).toContain('function checkTheme()')
    expect(script).not.toContain('HTMLFormElement.prototype.submit')
  })

  it('默认注入脚本不包含暂停控制, 显式开启后包含', () => {
    expect(getWrappedInjectedJavaScript()).not.toContain('window.__wrappedSetPaused')

    const paused = getWrappedInjectedJavaScript(undefined, { pause: true })
    expect(paused).toContain('window.__wrappedSetPaused')
    expect(paused).toContain('wrappedRafPending')
    expect(paused).toContain('post("paused"')
    expect(() => new Function(paused)).not.toThrow()
  })

  it('通用 HTML 转换按 options.pause 决定是否注入暂停脚本', () => {
    const raw = '<html><body><img src="https://lain.bgm.tv/pic/cover/l/1.jpg"></body></html>'
    expect(transformWrappedHTML(raw)).not.toContain('window.__wrappedSetPaused')
    expect(transformWrappedHTML(raw, { pause: true })).toContain('window.__wrappedSetPaused')
  })

  it('注入脚本接管 Web Share 以回传图片保存', () => {
    const script = getWrappedInjectedJavaScript()
    expect(script).toContain('function installShareBridge()')
    expect(script).toContain('Object.defineProperty(navigator, "canShare"')
    expect(script).toContain('Object.defineProperty(navigator, "share"')
    expect(script).toContain('post("share"')
    expect(() => new Function(script)).not.toThrow()
  })

  it('不触碰普通脚本与文本中的 URL, 处理 srcset 逗号', () => {
    const rawScript =
      '<script>var html = \'<img src="https://lain.bgm.tv/pic/cover/l/3.jpg">\';</script>'
    const html = transformWrappedHTML(
      '<script>var u = "https://lain.bgm.tv/pic/cover/l/1.jpg";</script>' +
        rawScript +
        '<p>https://lain.bgm.tv/pic/cover/l/1.jpg</p>' +
        '<img srcset="https://lain.bgm.tv/pic/cover/l/1.jpg 1x, https://lain.bgm.tv/pic/cover/l/2.jpg 2x">'
    )
    expect(html).toContain('var u = "https://lain.bgm.tv/pic/cover/l/1.jpg";')
    expect(html).toContain(rawScript)
    expect(html).toContain('<p>https://lain.bgm.tv/pic/cover/l/1.jpg</p>')
    expect(html).toContain('/wrapped/lain/pic/cover/l/1.jpg?v=0123456789abcdef 1x,')
    expect(html).toContain('/wrapped/lain/pic/cover/l/2.jpg?v=0123456789abcdef 2x')
  })

  it('重写 json 数据脚本中的图片地址', () => {
    const html = transformWrappedHTML(
      '<script type=application/json>{"cover":"https://lain.bgm.tv/pic/cover/l/1.jpg"}</script>' +
        '<style>.a{background:url("https://lain.bgm.tv/pic/cover/l/2.jpg")}</style>' +
        '<!-- <img src="https://lain.bgm.tv/pic/cover/l/3.jpg"> -->'
    )
    expect(html).toContain('/wrapped/lain/pic/cover/l/1.jpg?v=0123456789abcdef')
    expect(html).toContain(
      'url("https://proxy.example.test/wrapped/lain/pic/cover/l/2.jpg?v=0123456789abcdef")'
    )
    expect(html).toContain('<!-- <img src="https://lain.bgm.tv/pic/cover/l/3.jpg"> -->')
  })
})

describe('Google 统计过滤', () => {
  it('所有 wrapped 页面都移除 GA / gtag 脚本', () => {
    const html = transformWrappedHTML(
      [
        '<html><body><p>ok</p>',
        '<script>window.keep = 1;</script>',
        '<script>',
        'window.dataLayer = window.dataLayer || [];',
        'function gtag(){dataLayer.push(arguments);}',
        "gtag('config', 'G-1109JLGMHN');",
        "(function(){var ga=document.createElement('script');ga.src='https://www.googletagmanager.com/gtag/js?id=G-1109JLGMHN';document.body.appendChild(ga);})();",
        '</script>',
        '<script async src="https://www.google-analytics.com/analytics.js"></script>',
        '</body></html>'
      ].join('')
    )

    expect(html).not.toContain('googletagmanager')
    expect(html).not.toContain('google-analytics')
    expect(html).not.toContain('G-1109JLGMHN')
    expect(html).toContain('<script>window.keep = 1;</script>')
    expect(html).toContain('<p>ok</p>')
  })
})

describe('站点工具栏隐藏', () => {
  it('通用 wrapped 页面隐藏 bgm 头部导航', () => {
    const html = transformWrappedHTML(
      '<html><head></head><body><div id="headerNeue2">header</div><div id="main">ok</div></body></html>'
    )
    expect(html).toContain('#headerNeue2,#navNeue2,#dock{display:none!important}')
    expect(html).toContain('<div id="main">ok</div>')
  })
})
