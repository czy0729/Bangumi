/*
 * @Author: czy0729
 * @Date: 2026-12-15 20:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 20:40:00
 */
import { stl } from '../stl'

describe('stl', () => {
  it('单个样式直接返回', () => {
    const style = { color: 'red' }
    expect(stl(style)).toBe(style)
  })

  it('多个样式返回数组', () => {
    const s1 = { color: 'red' }
    const s2 = { fontSize: 14 }
    expect(stl(s1, s2)).toEqual([s1, s2])
  })

  it('过滤 falsy 值', () => {
    const style = { color: 'red' }
    expect(stl(null, undefined, false, style)).toBe(style)
  })

  it('全为假值时复用同一个空数组', () => {
    const empty = stl(undefined, false)
    expect(empty).toEqual([])
    expect(Object.isFrozen(empty)).toBe(true)
    expect(stl(null)).toBe(empty)
    expect(stl()).toBe(empty)
  })

  it('同一组引用重复组合复用同一个数组', () => {
    const s1 = { color: 'red' }
    const s2 = { fontSize: 14 }
    const s3 = { marginTop: 4 }

    expect(stl(s1, s2)).toBe(stl(s1, s2))
    expect(stl(s1, s2, s3)).toBe(stl(s1, s2, s3))
    expect(stl(s1, s2)).not.toBe(stl(s2, s1))
  })

  it('含非对象参数时返回新数组, 内容与顺序不变', () => {
    expect(stl('a', 'b')).toEqual(['a', 'b'])
    expect(stl('a', 'b')).not.toBe(stl('a', 'b'))
  })

  it('数组参数元素引用不变时复用结果', () => {
    const s1 = { color: 'red' }
    const nested = [{ fontSize: 14 }, { color: 'blue' }]
    expect(stl(s1, nested)).toBe(stl(s1, nested))
    expect(stl(s1, nested)).toEqual([s1, nested])
    expect(stl(s1, nested)).not.toBe(stl(s1, [{ fontSize: 14 }, { color: 'blue' }]))
  })

  it('数组参数含假值时按数组引用缓存', () => {
    const s1 = { color: 'red' }
    const nested = [{ fontSize: 14 }, false]
    expect(stl(s1, nested)).toBe(stl(s1, nested))
  })

  it('顶层内联字面量按内容复用组合', () => {
    const base = { flexDirection: 'row' as const }
    expect(stl(base, { marginTop: -2 })).toBe(stl(base, { marginTop: -2 }))
    expect(stl(base, { marginTop: -2 })).not.toBe(stl(base, { marginTop: -3 }))
    expect(stl(base, { marginTop: -2, width: 1 })).toBe(stl(base, { width: 1, marginTop: -2 }))
  })
})
