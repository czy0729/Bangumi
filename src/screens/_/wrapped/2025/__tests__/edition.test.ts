/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 07:00:00
 *
 * 2025 年鉴配置与地址测试
 */
import { getSupporterConfig } from '@utils/kv/worker'
import { getProxyStrategy } from '@utils/proxy'
import {
  AWARD_2025_BASE_URI,
  AWARD_2025_EDITION,
  AWARD_2025_PROXY_PREFIX,
  isAward2025Uri,
  transformAward2025HTML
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

describe('2025 年鉴地址', () => {
  it('识别 2025 年鉴首页与获奖页', () => {
    expect(isAward2025Uri(AWARD_2025_BASE_URI)).toBe(true)
    expect(isAward2025Uri(`${AWARD_2025_BASE_URI}/`)).toBe(true)
    expect(isAward2025Uri(`${AWARD_2025_BASE_URI}/winner`)).toBe(true)
    expect(isAward2025Uri('https://bangumi.tv/award/2025')).toBe(true)
    expect(isAward2025Uri('https://bgm.tv/award/2025?from=discovery')).toBe(true)
  })

  it('排除其它年份、站内页面与其它域名', () => {
    expect(isAward2025Uri('https://bgm.tv/award/2024')).toBe(false)
    expect(isAward2025Uri('https://bgm.tv/award/2025/nominate')).toBe(false)
    expect(isAward2025Uri('https://example.com/award/2025')).toBe(false)
    expect(isAward2025Uri('')).toBe(false)
  })

  it('导出年度接入配置', () => {
    expect(AWARD_2025_PROXY_PREFIX).toBe('/award/2025')
    expect(AWARD_2025_EDITION.year).toBe('2025')
    expect(AWARD_2025_EDITION.baseUri).toBe(AWARD_2025_BASE_URI)
    expect(AWARD_2025_EDITION.isUri).toBe(isAward2025Uri)
    expect(AWARD_2025_EDITION.transformHtml).toBe(transformAward2025HTML)
    expect(AWARD_2025_EDITION.freezeOnBlur).toBe(false)
    expect(AWARD_2025_EDITION.pauseOnBlur).toBe(true)
    expect(AWARD_2025_EDITION.safeAreaBackground).toBe('#000')
    expect(AWARD_2025_EDITION.statusBarIntent).toBe('light')
  })

  it('pauseOnBlur 通过转换选项控制暂停脚本注入', () => {
    const transformHtml = AWARD_2025_EDITION.transformHtml
    const raw = '<html><body></body></html>'
    expect(transformHtml(raw, { pause: !!AWARD_2025_EDITION.pauseOnBlur })).toContain(
      'window.__wrappedSetPaused'
    )
    expect(transformAward2025HTML(raw)).not.toContain('window.__wrappedSetPaused')
  })
})
