/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 20:57:22
 *
 * 2025 年鉴资源改写与 HTML 转换测试
 */
import { getSupporterConfig } from '@utils/kv/worker'
import { getProxyStrategy } from '@utils/proxy'
import { getAward2025ProxyBaseUrl, rewriteAward2025Html, transformAward2025HTML } from '../'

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
const PROXY_BASE = 'https://proxy.example.test/award/2025/0123456789abcdef'
const WRAPPED_BASE = 'https://proxy.example.test/wrapped'
const SIGN = '0123456789abcdef'

beforeEach(() => {
  mockedStrategy.mockReturnValue({ disabled: false, ech: false })
  mockedConfig.mockReturnValue({
    host: '',
    secret: '',
    lainHost: 'https://proxy.example.test',
    lainSecret: 'secret'
  })
})

describe('2025 年鉴资源改写', () => {
  it('构建带路径签名的代理前缀', () => {
    expect(getAward2025ProxyBaseUrl()).toBe(PROXY_BASE)
    expect(getAward2025ProxyBaseUrl(null)).toBe('')
  })

  it('改写 lain 图片、根相对资源与内联转义地址', () => {
    const html = rewriteAward2025Html(
      [
        '<img data-src="//lain.bgm.tv/r/400/pic/cover/l/1.jpg">',
        '<img src="\\/\\/lain.bgm.tv\\/pic\\/user\\/l\\/1.jpg">',
        '<link rel="stylesheet" href="/css/award_2025_pre.css?r785">',
        '<script src="/js/pngfixed.js"></script>',
        '<script src="/min/g=js?r785"></script>',
        '<link rel="icon" href="/img/favicon.ico">',
        '<script>var model = "/img/event/2025/bgm_low_poly.obj";</script>',
        '<div style="background:url(/img/event/2024/hero.png)"></div>',
        '<script type="importmap">{"imports":{"three":"/js/three/three.module.min.js","three/addons/":"/js/three/jsm/"}}</script>',
        '<script type="module">await import("/js/event/2025/app.js?r785")</script>',
        '<script>var smile = "\\/img\\/smiles\\/tv\\/01.gif";</script>',
        '<a href="/subject/1">条目</a>',
        '<a href="https://bgm.tv/award/2025/winner">获奖</a>'
      ].join(''),
      PROXY_BASE
    )

    expect(html).toContain(`data-src="${WRAPPED_BASE}/lain/r/200/pic/cover/l/1.jpg?v=${SIGN}"`)
    expect(html).toContain(`src="${WRAPPED_BASE}/lain/pic/user/l/1.jpg?v=${SIGN}"`)
    expect(html).toContain(`href="${PROXY_BASE}/bgm/css/award_2025_pre.css?r785"`)
    expect(html).toContain(`src="${PROXY_BASE}/bgm/js/pngfixed.js"`)
    expect(html).toContain(`src="${PROXY_BASE}/bgm/min/g=js?r785"`)
    expect(html).toContain(`href="${PROXY_BASE}/bgm/img/favicon.ico"`)
    expect(html).toContain(`"${PROXY_BASE}/bgm/img/event/2025/bgm_low_poly.obj"`)
    expect(html).toContain(`url(${WRAPPED_BASE}/bgm/img/event/2024/hero.png?v=${SIGN})`)
    expect(html).toContain(`"three":"${PROXY_BASE}/bgm/js/three/three.module.min.js"`)
    expect(html).toContain(`"three/addons/":"${PROXY_BASE}/bgm/js/three/jsm/"`)
    expect(html).toContain(`import("${PROXY_BASE}/bgm/js/event/2025/app.js?r785")`)
    expect(html).toContain(`"${WRAPPED_BASE}/bgm/img/smiles/tv/01.gif?v=${SIGN}"`)
    expect(html).toContain('href="/subject/1"')
    expect(html).toContain('href="https://bgm.tv/award/2025/winner"')
    expect(html).not.toContain('lain.bgm.tv')
    expect(html).not.toContain('/r/400/pic/')
  })

  it('TBA 获奖页的 CSS / JS 与 GLB 模型继续走年鉴代理', () => {
    const html = rewriteAward2025Html(
      [
        '<link rel="stylesheet" href="/css/award_2025_nominate.css?r785">',
        '<link rel="stylesheet" href="/css/award_2025_winner.css?r785">',
        '<script src="/js/event/2025/common.js?r785"></script>',
        '<script type="module">',
        "import { createAwardHero } from '/js/event/2025/hero_particles.js?r785';",
        "import { createAwardModel2024 } from '/js/event/2025/model_obj.js?r785';",
        "const modelFx = createAwardModel2024({ modelUrl: '/img/event/2025/bgm_38_min.glb' });",
        "const fallback = 'https://bgm.tv/img/event/2025/bgm_38_min.glb';",
        '</script>',
        '<img src="//lain.bgm.tv/r/400/pic/cover/l/1.jpg" loading="lazy">'
      ].join(''),
      PROXY_BASE
    )

    expect(html).toContain(`href="${PROXY_BASE}/bgm/css/award_2025_nominate.css?r785"`)
    expect(html).toContain(`href="${PROXY_BASE}/bgm/css/award_2025_winner.css?r785"`)
    expect(html).toContain(`src="${PROXY_BASE}/bgm/js/event/2025/common.js?r785"`)
    expect(html).toContain(`'${PROXY_BASE}/bgm/js/event/2025/hero_particles.js?r785'`)
    expect(html).toContain(`'${PROXY_BASE}/bgm/js/event/2025/model_obj.js?r785'`)
    expect(html).toContain(`'${PROXY_BASE}/bgm/img/event/2025/bgm_38_min.glb'`)
    expect(html).toContain(`'${PROXY_BASE}/bgm/img/event/2025/bgm_38_min.glb';`)
    expect(html).toContain(`src="${WRAPPED_BASE}/lain/r/200/pic/cover/l/1.jpg?v=${SIGN}"`)
    expect(html).not.toContain('/wrapped/bgm/img/event/2025/bgm_38_min.glb')
    expect(html).not.toContain("'/img/event/2025/bgm_38_min.glb'")
  })

  it('非直连模式注入代理脚本与暂停控制并延迟加载图片', () => {
    const html = transformAward2025HTML(
      [
        '<html><body>',
        '<img src="//lain.bgm.tv/r/400/pic/cover/l/1.jpg?r=1&hd=1">',
        '<img class="lazy-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" data-src="//lain.bgm.tv/r/400/pic/cover/l/2.jpg">',
        '</body></html>'
      ].join(''),
      { pause: true }
    )
    const wrapped1 = `${WRAPPED_BASE}/lain/r/200/pic/cover/l/1.jpg?r=1&hd=1&v=${SIGN}`
    const wrapped2 = `${WRAPPED_BASE}/lain/r/200/pic/cover/l/2.jpg?v=${SIGN}`
    expect(html).toContain(`data-wrapped-lazy="${wrapped1}"`)
    expect(html).toContain('src="data:image/gif;base64,')
    expect(html).toContain(`data-src="${wrapped2}"`)
    expect(html).toContain(`data-wrapped-lazy="${wrapped2}"`)
    expect(html).toContain('var enabled = true;')
    expect(html).toContain('"https://proxy.example.test"')
    expect(html).toContain('window.__wrappedSetPaused')
    expect(html).toContain('</script></body></html>')
  })

  it('data-src 懒加载标记跳过脚本内容、兼容单引号且优先于真实 src', () => {
    const html = transformAward2025HTML(
      [
        '<html><body>',
        '<script>var s = \'<img data-src="//lain.bgm.tv/pic/cover/l/9.jpg">\';</script>',
        "<img data-src='//lain.bgm.tv/pic/cover/l/3.jpg'>",
        '<img data-src="//lain.bgm.tv/pic/cover/l/4.jpg">',
        '<img src="//lain.bgm.tv/r/400/pic/cover/l/5.jpg" data-src="//lain.bgm.tv/r/400/pic/cover/l/6.jpg">',
        '</body></html>'
      ].join('')
    )

    expect(html.match(/data-wrapped-lazy=/g)).toHaveLength(3)
    expect(html).toContain(`data-wrapped-lazy="${WRAPPED_BASE}/lain/pic/cover/l/3.jpg?v=${SIGN}"`)
    expect(html).toContain(`data-wrapped-lazy="${WRAPPED_BASE}/lain/pic/cover/l/4.jpg?v=${SIGN}"`)
    expect(html).toContain(
      `data-wrapped-lazy="${WRAPPED_BASE}/lain/r/200/pic/cover/l/6.jpg?v=${SIGN}"`
    )
    expect(html).not.toContain('/pic/cover/l/5.jpg')
    expect(html).not.toContain(
      `data-wrapped-lazy="${WRAPPED_BASE}/lain/pic/cover/l/9.jpg?v=${SIGN}"`
    )
  })

  it('移除 Google Analytics / gtag 统计脚本', () => {
    const html = transformAward2025HTML(
      [
        '<html><body>',
        '<script src="/js/event/2025/common.js?r785"></script>',
        '<script>window.keep = 1;</script>',
        '<script>',
        'window.dataLayer = window.dataLayer || [];',
        'function gtag(){dataLayer.push(arguments);}',
        "gtag('config', 'G-1109JLGMHN');",
        "(function(){var ga=document.createElement('script');ga.src='https://www.googletagmanager.com/gtag/js?id=G-1109JLGMHN';document.body.appendChild(ga);})();",
        '</script>',
        '<script async src="https://www.googletagmanager.com/gtag/js?id=G-1109JLGMHN"></script>',
        '</body></html>'
      ].join('')
    )

    expect(html).not.toContain('googletagmanager')
    expect(html).not.toContain('G-1109JLGMHN')
    expect(html).not.toContain('google-analytics')
    expect(html).toContain('<script>window.keep = 1;</script>')
    expect(html).toContain('common.js')
  })

  it('隐藏站点头部导航与底部工具栏', () => {
    const html = transformAward2025HTML(
      '<html><head><title>t</title></head><body><div id="headerNeue2">header</div><div id="dock">dock</div><div id="main">ok</div></body></html>'
    )
    expect(html).toContain(
      '<style id="wrapped-hide-chrome">#headerNeue2,#navNeue2,#dock{display:none!important}</style>'
    )
    expect(html).toContain('<div id="main">ok</div>')
  })

  it('直连模式不改写地址但保留懒加载与脚本注入', () => {
    mockedStrategy.mockReturnValue({ disabled: true, ech: false })
    const raw = '<html><body><img src="//lain.bgm.tv/pic/cover/l/1.jpg"></body></html>'
    const html = transformAward2025HTML(raw)
    expect(html).toContain('data-wrapped-lazy="//lain.bgm.tv/pic/cover/l/1.jpg"')
    expect(html).toContain('var enabled = false;')
    expect(html).toContain('<script>')
  })
})
