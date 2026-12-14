/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * props 变化描述: 重建标记, 真实变化, 段数上限
 */
import { diffProps } from '../diff'

describe('diffProps', () => {
  it('同值新引用标记为可避免', () => {
    const { text } = diffProps({ a: { x: 1 } }, { a: { x: 1 } })
    expect(text).toContain('a: 新引用（值相同')
  })

  it('函数重建标记来源', () => {
    const { text } = diffProps({ onPress: () => {} }, { onPress: () => {} })
    expect(text).toContain('onPress: 内联函数（prop 同名')
  })

  it('数组重建标记为可避免', () => {
    const { text } = diffProps({ list: [1] }, { list: [1] })
    expect(text).toContain('list: 新数组（值相同')
  })

  it('真实值变化给出前后值', () => {
    const { text } = diffProps({ text: 'a' }, { text: 'b' })
    expect(text).toBe('props{text: "a" → "b"}')
  })

  it('变化段数超过上限时截断并标记剩余段数', () => {
    const before: Record<string, number> = {}
    const after: Record<string, number> = {}
    for (let i = 0; i < 200; i += 1) {
      before[`k${i}`] = 0
      after[`k${i}`] = 1
    }

    const { text } = diffProps(before, after)
    expect(text).toContain('…+80')
    expect(text.split(', ').length).toBe(121)
  })
})
