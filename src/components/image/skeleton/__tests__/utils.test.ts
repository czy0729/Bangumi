/*
 * @Author: czy0729
 * @Date: 2026-12-18 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 00:00:00
 */
import { getUriKey, isSkeletonEnabled } from '../utils'

describe('getUriKey', () => {
  it('空地址统一返回空串哨兵', () => {
    expect(getUriKey(undefined)).toBe('')
    expect(getUriKey('')).toBe('')
    expect(getUriKey(null as never)).toBe('')
  })

  it('非空地址转字符串', () => {
    expect(getUriKey('https://lain.bgm.tv/pic/cover/l/a.jpg')).toBe(
      'https://lain.bgm.tv/pic/cover/l/a.jpg'
    )
    expect(getUriKey(12 as never)).toBe('12')
  })
})

describe('isSkeletonEnabled', () => {
  const base = {
    uriKey: 'https://lain.bgm.tv/pic/cover/l/a.jpg',
    hasLayout: true,
    inViewVisible: true,
    loaded: false,
    textOnly: false,
    placeholder: true,
    web: false,
    imageSkeleton: true,
    cached: false
  }

  it('全部满足才允许进入骨架流程', () => {
    expect(isSkeletonEnabled(base)).toBe(true)
  })

  it.each([
    ['uri 为空', { uriKey: '' }],
    ['未量出宽高', { hasLayout: false }],
    ['不可见', { inViewVisible: false }],
    ['已加载', { loaded: true }],
    ['纯文字', { textOnly: true }],
    ['无占位', { placeholder: false }],
    ['Web', { web: true }],
    ['全局开关关闭', { imageSkeleton: false }],
    ['已展示超时入缓存', { cached: true }]
  ])('%s 时不允许', (_name, patch) => {
    expect(isSkeletonEnabled({ ...base, ...patch })).toBe(false)
  })
})
