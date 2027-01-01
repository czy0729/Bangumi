/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { getInsetPadding } from '../utils'

const insets = { top: 44, right: 6, bottom: 34, left: 12 }

describe('安全区内边距', () => {
  it('四边按单边、轴向、全局顺序叠加，显式零值优先', () => {
    expect(
      getInsetPadding(insets, undefined, [
        { padding: 8, paddingVertical: 4 },
        { paddingTop: 0, paddingLeft: 2 }
      ])
    ).toEqual({ paddingTop: 44, paddingRight: 14, paddingBottom: 38, paddingLeft: 14 })
  })

  it('页脚独立留白时不覆盖底部样式', () => {
    expect(
      getInsetPadding(insets, ['top', 'left', 'right'], { paddingHorizontal: 4, paddingBottom: 8 })
    ).toEqual({ paddingTop: 44, paddingLeft: 16, paddingRight: 10 })
  })

  it('空方向和零安全区不覆盖原样式', () => {
    expect(getInsetPadding(insets, [], undefined)).toEqual({})
    expect(getInsetPadding({ ...insets, top: 0 }, ['top'], { paddingTop: 12 })).toEqual({})
  })
})
