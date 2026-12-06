/*
 * @Author: czy0729
 * @Date: 2026-12-07 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 00:30:00
 *
 * 小圣杯股息: 比率、活股/圣殿股息与精炼消耗
 */
jest.mock('@stores', () => ({
  _: {},
  tinygrailStore: {}
}))

jest.mock('@constants', () => ({
  IOS: false
}))

jest.mock('@utils', () => ({
  decimal: (value: any) => value,
  desc: (a: any, b: any) => (a === b ? 0 : a > b ? -1 : 1),
  formatNumber: (value: any) => String(value),
  getTimestamp: () => 1000,
  info: jest.fn(),
  lastDate: (time: number) => `t:${time}`,
  throttle: (fn: (...args: any[]) => any) => fn,
  tinygrailFixedTime: (time: string) => time,
  toFixed: (value: number, num: number = 2) => Number(value).toFixed(num)
}))

import {
  calculateRate,
  calculateRatio,
  calculateRefineCost,
  calculateTempleRate,
  calculateTempleTotalRate,
  calculateTotalRate
} from '../utils'

describe('calculateRatio', () => {
  it('按排名折算比率', () => {
    expect(calculateRatio(401)).toBe(1)
  })

  it('比率保留两位小数', () => {
    // 原始值 1.0050000000000001, 不取整会得到长尾小数
    expect(calculateRatio(400)).toBe(1.01)
  })

  it('排名越界时比率不为负', () => {
    expect(calculateRatio(601)).toBe(0)
    expect(calculateRatio(700)).toBe(0)
  })
})

describe('calculateRate', () => {
  it('排名 500 内按比率乘利率', () => {
    expect(calculateRate(2, 401)).toBe(2)
  })

  it('排名为 0 时按星数, 不按 (601 - 0) 折算', () => {
    // 与 stores/tinygrail/utils.ts 的版本不同: 那边 rank = 0 会按 (601 - 0) 计算
    expect(calculateRate(2, 0, 5)).toBe(10)
  })

  it('排名 500 外按星数', () => {
    expect(calculateRate(2, 501, 3)).toBe(6)
  })

  it('利率为 0 时按星数, 不按比率乘 0', () => {
    expect(calculateRate(0, 401, 5)).toBe(10)
  })
})

describe('calculateTempleRate', () => {
  it('固定资产按等级与精炼放大', () => {
    // rate = 2, level = 1, refine = 2 → 2 / (2 * 1 + 1) * (2 * (1 + 2) + 1)
    expect(calculateTempleRate(2, 401, 0, 1, 2)).toBeCloseTo(4.6667, 4)
  })

  it('排名 500 外按星数', () => {
    expect(calculateTempleRate(2, 501, 3, 1, 0)).toBe(6)
  })
})

describe('calculateTotalRate / calculateTempleTotalRate', () => {
  it('活股总股息 = 数量 × 当前股息', () => {
    expect(calculateTotalRate({ amount: 10, rate: 2, rank: 401 })).toBe(20)
    expect(calculateTotalRate({ state: 4, rate: 2, rank: 501, stars: 3 })).toBe(24)
  })

  it('isBase 时直接用原始利率', () => {
    expect(calculateTotalRate({ amount: 10, rate: 2, rank: 501 }, true)).toBe(20)
  })

  it('圣殿总股息按 cLevel 优先、asset 计数', () => {
    // cLevel = 1 优先于 level = 2 → 2 / 3 * 5 = 3.33, 再乘 assets 3
    expect(
      calculateTempleTotalRate({ assets: 3, rate: 2, rank: 401, level: 2, cLevel: 1, refine: 1 })
    ).toBe(10)
  })
})

describe('calculateRefineCost', () => {
  it('按 1.3 的指数取整', () => {
    expect(calculateRefineCost(0)).toBe(10000)
    expect(calculateRefineCost(1)).toBe(13000)
    // 1.3^4 * 10000 = 28561.000000000004, 不取整会带出小数
    expect(calculateRefineCost(4)).toBe(28561)
  })
})
