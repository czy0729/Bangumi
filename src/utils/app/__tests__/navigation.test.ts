/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:30:00
 *
 * appNavigate: 滚动门控 / 站内路由 / 代理域名还原 / 站外与异常兜底
 */
jest.mock('../../utils', () => ({
  open: jest.fn()
}))

jest.mock('../../fetch', () => ({
  t: jest.fn()
}))

jest.mock('../../async', () => ({
  syncSystemStore: jest.fn(),
  syncUIStore: jest.fn()
}))

jest.mock('../data-source', () => ({
  fixedBgmUrl: (url: string) => url,
  matchBgmLink: jest.fn()
}))

import { syncSystemStore, syncUIStore } from '../../async'
import { t } from '../../fetch'
import { open } from '../../utils'
import { matchBgmLink } from '../data-source'
import { appNavigate, canAppNavigate } from '../navigation'

import type { Navigation } from '@types'

const mockMatchBgmLink = matchBgmLink as jest.Mock
const mockOpen = open as jest.Mock
const mockT = t as jest.Mock

/** 设置滚动状态 */
function setScrolling(isScrolling: boolean) {
  ;(syncUIStore as jest.Mock).mockReturnValue({ isScrolling })
}

/** 设置代理域名 */
function setWorkerProxy(workerProxy: string) {
  ;(syncSystemStore as jest.Mock).mockReturnValue({ setting: { workerProxy } })
}

function createNavigation() {
  return { push: jest.fn() }
}

beforeEach(() => {
  jest.clearAllMocks()
  setScrolling(false)
  setWorkerProxy('')
  mockMatchBgmLink.mockReturnValue(undefined)
})

describe('canAppNavigate', () => {
  it('站内可路由链接返回 true 且不依赖 navigation 对象', () => {
    mockMatchBgmLink.mockReturnValue({ route: 'Subject', params: {} })

    expect(canAppNavigate('https://bgm.tv/subject/1')).toBe(true)
  })

  it('站外链接、未匹配路由与空地址返回 false', () => {
    expect(canAppNavigate('https://example.com/subject/1')).toBe(false)
    expect(canAppNavigate('https://bgm.tv/unknown')).toBe(false)
    expect(canAppNavigate('')).toBe(false)
  })

  it('代理域名先还原再匹配站内路由', () => {
    setWorkerProxy('https://proxy.test')
    mockMatchBgmLink.mockReturnValue({ route: 'Subject', params: {} })

    expect(canAppNavigate('https://proxy.test/subject/1')).toBe(true)
    expect(mockMatchBgmLink).toHaveBeenCalledWith('https://bgm.tv/subject/1')
  })
})

describe('appNavigate', () => {
  it('列表滚动中不响应跳转', () => {
    setScrolling(true)

    expect(
      appNavigate('https://bgm.tv/subject/1', createNavigation() as unknown as Navigation)
    ).toBe(false)
    expect(mockOpen).not.toHaveBeenCalled()
    expect(mockT).not.toHaveBeenCalled()
  })

  it('站内链接命中路由时 push 并带上 _url 与合并后的参数', () => {
    const navigation = createNavigation()
    mockMatchBgmLink.mockReturnValue({
      route: 'Subject',
      params: { subjectId: '1' }
    })

    expect(
      appNavigate('https://bgm.tv/subject/1', navigation as unknown as Navigation, { from: 'feed' })
    ).toBe(true)

    expect(navigation.push).toHaveBeenCalledWith('Subject', {
      _url: 'https://bgm.tv/subject/1',
      subjectId: '1',
      from: 'feed'
    })
    expect(mockT).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ to: 'Subject', subjectId: '1' })
    )
  })

  it('代理域名先还原成站内域名再匹配', () => {
    const navigation = createNavigation()
    setWorkerProxy('https://proxy.test')
    mockMatchBgmLink.mockReturnValue({
      route: 'Subject',
      params: { subjectId: '1' }
    })

    appNavigate('https://proxy.test/subject/1', navigation as unknown as Navigation)

    expect(mockMatchBgmLink).toHaveBeenCalledWith('https://bgm.tv/subject/1')
    expect(navigation.push).toHaveBeenCalledWith(
      'Subject',
      expect.objectContaining({ _url: 'https://bgm.tv/subject/1' })
    )
  })

  it('没有路由对象时退回浏览器打开', () => {
    const navigation = createNavigation()
    mockMatchBgmLink.mockReturnValue({
      route: 'Subject',
      params: {}
    })

    expect(appNavigate('https://bgm.tv/subject/1')).toBe(false)

    expect(mockOpen).toHaveBeenCalledWith('https://bgm.tv/subject/1')
    expect(navigation.push).not.toHaveBeenCalled()
    expect(mockT).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ to: 'WebBrowser', url: 'https://bgm.tv/subject/1' })
    )
  })

  it('站外链接在 openWebBrowser 关闭时不调起浏览器', () => {
    const navigation = createNavigation()

    expect(
      appNavigate(
        'https://example.com/x',
        navigation as unknown as Navigation,
        {},
        undefined,
        false
      )
    ).toBe(false)

    expect(mockOpen).not.toHaveBeenCalled()
    expect(navigation.push).not.toHaveBeenCalled()
  })

  it('匹配过程抛错时返回 false', () => {
    mockMatchBgmLink.mockImplementation(() => {
      throw new Error('boom')
    })

    expect(
      appNavigate('https://bgm.tv/subject/1', createNavigation() as unknown as Navigation)
    ).toBe(false)
  })
})
