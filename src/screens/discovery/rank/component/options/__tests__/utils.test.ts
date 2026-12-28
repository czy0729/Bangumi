/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 筛选标签折叠与选中项定位
 */
import { getVisibleIndexes } from '../utils'

describe('排行榜筛选标签', () => {
  it('短组及刚好两行时保持原顺序', () => {
    expect(getVisibleIndexes(3, 4, 2)).toEqual([0, 1, 2])
    expect(getVisibleIndexes(4, 4, 0)).toEqual([0, 1, 2, 3])
  })

  it('收起时保留全部和两行外的已选项，展开后恢复原位置', () => {
    expect(getVisibleIndexes(7, 4, 5)).toEqual([0, 1, 2, 5])
    expect(getVisibleIndexes(7, 7, 5)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('改变列数或重置选择时不重复显示标签', () => {
    expect(getVisibleIndexes(7, 2, 4)).toEqual([0, 4])
    expect(getVisibleIndexes(7, 6, 4)).toEqual([0, 1, 2, 3, 4, 5])
    expect(getVisibleIndexes(7, 4, 0)).toEqual([0, 1, 2, 3])
  })
})
