/*
 * @Author: czy0729
 * @Date: 2026-12-07 22:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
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

import { calculateRate, isRefinePanel, mapItems, parseRefineJSON, toCharacter } from '../utils'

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

describe('parseRefineJSON', () => {
  it('保留超长整数并忽略字符串内的数字', () => {
    const result = parseRefineJSON(
      '{"State":0,"Value":{"TotalCost":900719925474099312345,"Balance":303974725.1,"History":[{"Id":9999999999999999999,"Note":"9007199254740993"}]}}'
    ) as {
      Value: {
        TotalCost: string
        Balance: number
        History: { Id: string; Note: string }[]
      }
    }

    expect(result.Value.TotalCost).toBe('900719925474099312345')
    expect(result.Value.History[0].Id).toBe('9999999999999999999')
    expect(result.Value.Balance).toBe(303974725.1)
    expect(result.Value.History[0].Note).toBe('9007199254740993')
  })

  it('安全整数与转义引号保持原类型', () => {
    expect(parseRefineJSON('{"Quote":"a\\"1","Count":12}')).toEqual({
      Quote: 'a"1',
      Count: 12
    })
  })
})

describe('isRefinePanel', () => {
  const odds = [10, 60, 20, 8, 2]
  const row = {
    Id: '9999999999999999999',
    LogTime: '2026-12-20T10:00:00',
    Mode: 0,
    Cost: 10000,
    Outcome: 1,
    PreviousLevel: 9,
    FinalLevel: 10,
    Odds: '10,60,20,10,0'
  }
  const panel = {
    Refine: 9,
    Peak: 10,
    Assets: 2500,
    Sacrifices: 2500,
    Balance: 15000,
    Legacy: false,
    Previous: -1,
    Attempts: 1,
    TotalCost: '900719925474099312345',
    Quote: '00123',
    History: [row],
    Options: [0, 1, 2].map(Mode => ({
      Mode,
      Cost: 10000,
      Odds: odds,
      BaseOdds: odds
    }))
  }

  it('接受完整面板', () => {
    expect(isRefinePanel(panel)).toBe(true)
  })

  it.each([
    { Peak: undefined },
    { Previous: 5 },
    { Attempts: -1 },
    { TotalCost: undefined },
    { History: [{ ...row, LogTime: undefined }] },
    { History: [{ ...row, Outcome: 9 }] },
    { History: [{ ...row, Mode: 3 }] },
    { Options: panel.Options.filter(item => item.Mode !== 2) },
    { Options: [{ ...panel.Options[0], Odds: [1, 2] }, ...panel.Options.slice(1)] }
  ])('拒绝字段不完整或越界的面板：%o', patch => {
    expect(isRefinePanel({ ...panel, ...patch })).toBe(false)
  })
})
