/*
 * @Author: czy0729
 * @Date: 2026-12-06 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * getThumbs 只接受正整数长度, 超出上限截断
 */
jest.mock('@constants', () => ({
  CDN_ADV: jest.fn((subjectId: string | number, index: number) => `adv/${subjectId}/${index}`)
}))

import { getThumbs } from '../utils'

describe('getThumbs', () => {
  it('正整数长度生成对应数量', () => {
    expect(getThumbs(1, 2)).toHaveLength(2)
  })

  it('非整数与负数返回空数组', () => {
    expect(getThumbs(1, NaN)).toEqual([])
    expect(getThumbs(1, 1.5)).toEqual([])
    expect(getThumbs(1, -1)).toEqual([])
    expect(getThumbs(1, 0)).toEqual([])
  })

  it('超大长度截断到上限', () => {
    expect(getThumbs(1, 1000000)).toHaveLength(100)
    expect(getThumbs(1, 100)).toHaveLength(100)
  })
})
