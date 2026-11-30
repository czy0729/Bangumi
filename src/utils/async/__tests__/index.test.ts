/*
 * @Author: czy0729
 * @Date: 2026-11-30 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:37:39
 *
 * 同步 store 访问与按设置的文本转换
 */
const mockSystemStore = { setting: { s2t: false, spacing: false } }

jest.mock('@stores/system', () => ({ __esModule: true, default: mockSystemStore }))
jest.mock('@stores/user', () => ({ __esModule: true, default: { tag: 'user' } }))
jest.mock('@stores/theme', () => ({ __esModule: true, default: { tag: 'theme' } }))
jest.mock('@stores/ui', () => ({ __esModule: true, default: { tag: 'ui' } }))
jest.mock('@stores/rakuen', () => ({ __esModule: true, default: { tag: 'rakuen' } }))
jest.mock('@utils/thirdParty/open-cc', () => ({ s2t: (str: string) => `s2t(${str})` }))
jest.mock('@utils/thirdParty/pangu-lite', () => ({ spacing: (str: string) => `spacing(${str})` }))

// setup.js 已按解析路径 mock 了 @utils/async 本体, 这里取真实实现
const {
  syncRakuenStore,
  syncS2T,
  syncSpacing,
  syncSystemStore,
  syncThemeStore,
  syncUIStore,
  syncUserStore
} = jest.requireActual('../index')

describe('store 单例获取', () => {
  it('返回 store 的 default 导出且缓存同一引用', () => {
    expect(syncUserStore()).toBe(syncUserStore())
    expect(syncSystemStore()).toBe(mockSystemStore)
    expect(syncThemeStore()).toEqual({ tag: 'theme' })
    expect(syncUIStore()).toEqual({ tag: 'ui' })
    expect(syncRakuenStore()).toEqual({ tag: 'rakuen' })
  })
})

describe('syncS2T', () => {
  afterEach(() => {
    mockSystemStore.setting.s2t = false
  })

  it('非字符串原样返回', () => {
    mockSystemStore.setting.s2t = true
    expect(syncS2T(123)).toBe(123)
    expect(syncS2T(undefined)).toBe(undefined)
  })

  it('设置关闭时原样返回', () => {
    expect(syncS2T('中文')).toBe('中文')
  })

  it('设置开启时交给简繁转换', () => {
    mockSystemStore.setting.s2t = true
    expect(syncS2T('中文')).toBe('s2t(中文)')
  })
})

describe('syncSpacing', () => {
  afterEach(() => {
    mockSystemStore.setting.spacing = false
  })

  it('非字符串原样返回', () => {
    mockSystemStore.setting.spacing = true
    expect(syncSpacing(0)).toBe(0)
  })

  it('设置关闭时原样返回', () => {
    expect(syncSpacing('看Bangumi')).toBe('看Bangumi')
  })

  it('设置开启时交给排版模块', () => {
    mockSystemStore.setting.spacing = true
    expect(syncSpacing('看Bangumi')).toBe('spacing(看Bangumi)')
  })
})
