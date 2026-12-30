/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 筛选标签折叠与选中项定位
 */
import { getVisibleIndexes } from '../utils'

describe('设置面板筛选标签', () => {
  it('同时保留目录的已提交项和待选项，单列时待选项优先', () => {
    expect(getVisibleIndexes(8, 4, 7, 5)).toEqual([0, 1, 5, 7])
    expect(getVisibleIndexes(8, 4, 3, 5)).toEqual([0, 1, 5, 3])
    expect(getVisibleIndexes(8, 4, 7, 3)).toEqual([0, 1, 3, 7])
    expect(getVisibleIndexes(8, 1, 7, 5)).toEqual([7])
    expect(getVisibleIndexes(8, 0, 7, 5)).toEqual([])
  })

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
