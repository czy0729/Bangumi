/*
 * @Author: czy0729
 * @Date: 2026-08-19 07:59:57
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-19 07:59:57
 */
import { getPullDistance, shouldOpenMore } from '../scroll-view-horizontal/utils'
import { getListData } from '../utils'

describe('横向列表末端左拉', () => {
  it('列表未到底时不累计，交接帧扣除正常滚动距离', () => {
    expect(getPullDistance(0, 90, 100, 10)).toBe(0)
    expect(getPullDistance(0, 30, 10, 0)).toBe(20)
  })

  it('只有主动拉到阈值且正常松手才跳转', () => {
    const distance = getPullDistance(20, 40, 0, 0)
    expect(shouldOpenMore(distance, true)).toBe(true)
    expect(shouldOpenMore(distance, false)).toBe(false)
    expect(shouldOpenMore(getPullDistance(distance, -1, 0, 0), true)).toBe(false)
    expect(getPullDistance(distance, -80, 0, 0)).toBe(0)
  })
})

describe('horizontal-list/utils', () => {
  const items = [{ id: 1, image: 'a' }, { id: 2 }, { id: 3, image: 'b' }]

  it('getListData 没封面图的置后', () => {
    const sorted = getListData(items, true, 0, false)
    expect(sorted.map(item => item.id)).toEqual([1, 3, 2])
  })

  it('getListData 截取前 N 项', () => {
    expect(getListData(items, false, 2, false)).toHaveLength(2)
  })

  it('getListData scrolled 时返回全部', () => {
    expect(getListData(items, false, 2, true)).toHaveLength(3)
  })

  it('getListData 空数据返回空数组', () => {
    expect(getListData([], true, 0, false)).toEqual([])
  })
})
