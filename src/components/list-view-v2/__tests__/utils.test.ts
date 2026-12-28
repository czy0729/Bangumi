/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { createRowCache, getPaddingTop } from '../utils'

it('顶部留白按边、轴和全局顺序取值，百分比退回原生测量', () => {
  expect(getPaddingTop({ padding: 8, paddingVertical: 20, paddingTop: 0 })).toBe(0)
  expect(getPaddingTop({ padding: 8, paddingVertical: 20 })).toBe(20)
  expect(getPaddingTop({ paddingTop: '10%' })).toBeUndefined()
})

it('乱序测量、追加和截断只影响对应行之后的偏移', () => {
  const cache = createRowCache(100)
  cache.measure(3, 150)
  expect(cache.layout(4, 96).offset).toBe(546)
  cache.measure(1, 80)
  expect(cache.measure(1, 0)).toBe(false)
  expect(cache.layout(3, 176)).toEqual({ index: 3, length: 150, offset: 456 })
  cache.resize(6)
  expect(cache.layout(5, 0).offset).toBe(530)
  cache.resize(2)
  cache.resize(6)
  expect(cache.layout(5, 0).offset).toBe(480)
})
