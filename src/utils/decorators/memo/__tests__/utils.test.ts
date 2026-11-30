/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:37:51
 *
 * memo 第二参数: 比较键范围与跳过的 props
 */
import { logger } from '@utils/dev'
import { memoCompare } from '../utils'

describe('memoCompare', () => {
  it('无比较键时恒不更新', () => {
    expect(memoCompare({ a: 1 }, { a: 2 }, {} as any)).toBe(true)
  })

  it('传入键数组时只比较指定键', () => {
    expect(memoCompare({ a: 1, b: 1 }, { a: 1, b: 2 }, ['a'])).toBe(true)
    expect(memoCompare({ a: 1, b: 1 }, { a: 2, b: 1 }, ['a'])).toBe(false)
  })

  it('传入 defaultProps 对象时比较其键集合', () => {
    const defaultProps = { a: 0 }
    expect(memoCompare({ a: 1, b: 1 }, { a: 1, b: 2 }, defaultProps)).toBe(true)
    expect(memoCompare({ a: 1, b: 1 }, { a: 2, b: 1 }, defaultProps)).toBe(false)
  })

  it('深相等的嵌套对象不触发更新', () => {
    const defaultProps = { item: null }
    expect(
      memoCompare(
        { item: { id: 1, list: [1, 2] } },
        { item: { id: 1, list: [1, 2] } },
        defaultProps
      )
    ).toBe(true)
    expect(
      memoCompare(
        { item: { id: 1, list: [1, 2] } },
        { item: { id: 1, list: [1, 3] } },
        defaultProps
      )
    ).toBe(false)
  })

  it('跳过 navigation / 函数 / ref 值', () => {
    const defaultProps = { navigation: null, onClick: null, count: 0 }
    const prev = { navigation: { id: 1 }, onClick: () => {}, count: 1 }
    const next = { navigation: { id: 2 }, onClick: () => {}, count: 1 }
    expect(memoCompare(prev, next, defaultProps as any)).toBe(true)
  })

  it('剔除对象第一层的 _loaded', () => {
    const defaultProps = { item: null }
    expect(
      memoCompare({ item: { _loaded: 0, id: 1 } }, { item: { _loaded: 1, id: 1 } }, defaultProps)
    ).toBe(true)
  })

  it('布尔入参表示强制状态', () => {
    expect(memoCompare(true, false, {} as any)).toBe(true)
    expect(memoCompare(false, false, {} as any)).toBe(false)
  })

  it('dev 模式下更新会输出日志', () => {
    memoCompare({ a: 0 }, { a: 1 }, { a: 0 }, true, 'key')
    expect(logger.info).toHaveBeenCalled()
  })
})
