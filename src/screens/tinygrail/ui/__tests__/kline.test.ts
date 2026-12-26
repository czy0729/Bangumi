/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { getChartScale, getDailyCandles, getMonthStart } from '../kline-modal/utils'

const first = {
  Time: '2026-12-06T00:05:00',
  Begin: 1243.01,
  End: 1221,
  Low: 1221,
  High: 1500,
  Amount: 5449,
  Price: 7462729
}

const last = {
  Time: '2026-12-06T11:45:00',
  Begin: 1221,
  End: 1258,
  Low: 1221,
  High: 1258,
  Amount: 35,
  Price: 44030
}

describe('getMonthStart', () => {
  it.each([
    [new Date(2026, 11, 27), '2026-11-27'],
    [new Date(2026, 0, 1), '2025-12-01'],
    [new Date(2026, 2, 31), '2026-02-28'],
    [new Date(2024, 2, 31), '2024-02-29']
  ] as const)('上月同日跨年和月末回退：%s', (now, expected) => {
    expect(getMonthStart(now)).toBe(expected)
  })
})

describe('getDailyCandles', () => {
  it('乱序成交取首开末收，保留盘中极值并累计成交量', () => {
    const middle = { ...last, Time: '2026-12-06T09:00:00', Low: 1100, Amount: 1, Price: 1100 }
    const input = [last, middle, first]
    expect(getDailyCandles(input)).toEqual([
      {
        Time: '2026-12-06',
        Begin: 1243.01,
        End: 1258,
        Low: 1100,
        High: 1500,
        Amount: 5485,
        Price: 7507859
      }
    ])
    expect(input[0]).toBe(last)
    expect(first.End).toBe(1221)
  })

  it('无成交日留空，按接口日期区分午夜前后', () => {
    const data = getDailyCandles([
      { ...last, Time: '2026-12-08T00:00:00' },
      { ...first, Time: '2026-12-07T12:00:00', Amount: 0 },
      { ...first, Time: '2026-12-06T23:59:00' },
      { ...last, Time: '2026-12-09T00:00:00', Price: 0 },
      { ...last, Time: '2026-12-10T00:00:00', Low: 10, High: 20 }
    ])
    expect(data.map(item => item.Time)).toEqual(['2026-12-06', '2026-12-08'])
    expect(getDailyCandles([])).toEqual([])
  })
})

describe('getChartScale', () => {
  it('单日平盘居中显示，成交量独立缩放', () => {
    const scale = getChartScale([{ ...last, High: 1258, Low: 1258, Begin: 1258 }], 120)
    expect(scale.ticks).toEqual([1258])
    expect(scale.y(1258)).toBe(60)
    expect(scale.maxAmount).toBe(35)
  })

  it('最高最低价保留上下空间，价格从上往下递减', () => {
    const scale = getChartScale([first, last], 120)
    expect(scale.y(1500)).toBe(10)
    expect(scale.y(1221)).toBe(110)
    expect(scale.maxAmount).toBe(5449)
  })
})
