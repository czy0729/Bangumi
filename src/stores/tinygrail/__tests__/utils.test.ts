/*
 * @Author: czy0729
 * @Date: 2026-12-07 22:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 00:30:00
 *
 * 小圣杯数据: 股息计算、字段映射与服务器结果归一
 */
jest.mock('@constants', () => ({
  IOS: false
}))

jest.mock('@utils/ui', () => ({
  info: jest.fn()
}))

jest.mock('@utils', () => ({
  getTimestamp: () => 1000,
  throttle: (fn: (...args: any[]) => any) => fn,
  titleCase: (value: string) => `${value.charAt(0).toUpperCase()}${value.slice(1)}`,
  toFixed: (value: number, num: number = 2) => Number(value).toFixed(num)
}))

import { calculateRate, mapItems, toCharacter } from '../utils'

describe('calculateRate', () => {
  it('排名 500 内按排名与利率计算', () => {
    expect(calculateRate(2, 500)).toBeCloseTo(1.01, 6)
  })

  it('排名 500 外按星数计算', () => {
    expect(calculateRate(2, 501, 5)).toBe(10)
  })

  it('利率为 0 时也走星数', () => {
    expect(calculateRate(0, 100, 5)).toBe(10)
    expect(calculateRate()).toBe(0)
  })
})

describe('mapItems', () => {
  it('只映射指定字段, 支持函数转换', () => {
    const result = mapItems([{ a: 1, b: 'x', c: true }], {
      id: 'a',
      upper: (item: { b: string }) => item.b.toUpperCase()
    })

    expect(result).toEqual([{ id: 1, upper: 'X' }])
  })

  it('空数组返回空数组', () => {
    expect(mapItems([], { id: 'a' })).toEqual([])
  })
})

describe('toCharacter', () => {
  it('按字段特例归一服务器返回', () => {
    const data = toCharacter({
      CharacterId: 42,
      Icon: 'a.jpg',
      Rate: 1.2345,
      Fluctuation: 0.5,
      Sacrifices: 7,
      ZeroCount: 3,
      Name: 'n'
    })

    expect(data).toMatchObject({
      monoId: 42,
      icon: 'a.jpg',
      rate: 1.23,
      fluctuation: 50,
      sa: 7,
      st: 3,
      name: 'n',
      _loaded: 1000
    })
  })

  it('缺失字段回退到初始值, 特例字段不回退', () => {
    const data = toCharacter({ CharacterId: 1 })

    expect(data).toMatchObject({
      monoId: 1,
      rate: 0,
      fluctuation: 0,
      amount: 0
    })
    // icon / sa / st / monoId 走特例分支直接取服务器字段, 没命中时是 undefined 而不是 INIT 里的 0 / ''
    expect(data.icon).toBeUndefined()
    expect(data.sa).toBeUndefined()
    expect(data.st).toBeUndefined()

    expect(toCharacter({}).monoId).toBeUndefined()
  })
})
