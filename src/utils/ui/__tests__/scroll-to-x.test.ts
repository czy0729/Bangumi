/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 09:00:00
 *
 * 横向滚动定位: 索引命中与偏移计算
 */
import { scrollToX } from '../scroll-to-x'

import type { ScrollViewInstance } from 'react-native'

function setup() {
  const scrollTo = jest.fn()
  return {
    scrollTo,
    scrollView: { scrollTo } as unknown as ScrollViewInstance
  }
}

const DATA = [0, 1, 2, 3, 4, 5, 6, 7]

describe('scrollToX', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('索引达到 minIndex 时滚动到 (index - offset) * width', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, DATA, 6)
    jest.runAllTimers()

    expect(scrollTo.mock.calls[0][0]).toEqual({ x: 200, y: 0, animated: true })
  })

  it('索引小于 minIndex 不滚动', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, DATA, 1)
    jest.runAllTimers()

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('未命中或选中值为假值时不滚动', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, DATA, 99)
    scrollToX(scrollView, DATA, '')
    jest.runAllTimers()

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('multiple 取第一个命中的分组索引', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, [['a'], ['b', 'c', 'd', 'e', 'f', 'g']], 'g', { multiple: true })
    jest.runAllTimers()

    expect(scrollTo.mock.calls[0][0]).toEqual({ x: 150, y: 0, animated: true })
  })

  it('getter 决定比较值', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(
      scrollView,
      [{ k: 'a' }, { k: 'b' }, { k: 'c' }, { k: 'd' }, { k: 'e' }, { k: 'f' }],
      'f',
      { getter: item => item.k }
    )
    jest.runAllTimers()

    expect(scrollTo.mock.calls[0][0]).toEqual({ x: 150, y: 0, animated: true })
  })

  it('比较时统一转字符串', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, [1, 2, 3, 4, 5, 6], '6')
    jest.runAllTimers()

    expect(scrollTo.mock.calls[0][0]).toEqual({ x: 150, y: 0, animated: true })
  })

  it('width / offset / minIndex 可覆盖', () => {
    const { scrollTo, scrollView } = setup()
    scrollToX(scrollView, DATA, 6, { width: 30, offset: 3, minIndex: 2 })
    jest.runAllTimers()

    expect(scrollTo.mock.calls[0][0]).toEqual({ x: 90, y: 0, animated: true })
  })

  it('scrollView 为空不抛错', () => {
    expect(() => {
      scrollToX(null as any, DATA, 6)
      jest.runAllTimers()
    }).not.toThrow()
  })
})
