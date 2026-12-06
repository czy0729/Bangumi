/*
 * @Author: czy0729
 * @Date: 2026-12-06 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * squarifyNodes 不输出 treemap 回调里没有业务数据的根节点
 */
jest.mock('@utils', () => ({
  toFixed: jest.fn((value: number, num: number = 2) => Number(value).toFixed(num)),
  desc: jest.fn((a: number, b: number) => (a === b ? 0 : a > b ? -1 : 1))
}))

import { squarifyNodes } from '../utils'

describe('squarifyNodes', () => {
  it('只输出有数据的节点', () => {
    const nodes: any = [{ data: { name: 'a' }, weight: 1, price: 1, percent: 1 }]
    const result = squarifyNodes(nodes, 100, 100)

    expect(result).toHaveLength(1)
    expect(result.every(item => !!item.data)).toBe(true)
  })

  it('多节点时数量与输入一致', () => {
    const nodes: any = [
      { data: { name: 'a' }, weight: 1, price: 1, percent: 0.5 },
      { data: { name: 'b' }, weight: 1, price: 1, percent: 0.5 }
    ]
    const result = squarifyNodes(nodes, 100, 100)

    expect(result).toHaveLength(2)
    expect(result.some(item => !item.data)).toBe(false)
  })
})
