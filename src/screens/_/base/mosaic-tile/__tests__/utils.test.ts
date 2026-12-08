/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:49:40
 *
 * 验证瓷砖热力图日期推导: 区间格子的连续性/顺序、当前月去重、月份列与总数统计
 */
import {
  getDatesForMosaic,
  getMonthColumns,
  getMosaicDays,
  getMosaicFrame,
  getMosaicTotal
} from '../utils'

/** 'Y-m-d' 转 UTC 零点时间戳, 避免夏令时导致日差不是 24h */
function toTime(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

/** Date 转 'Y-m-d' */
function toYmd(date: Date) {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

describe('getDatesForMosaic', () => {
  it('从最近到最早, 相邻两项相差一天', () => {
    const days = getDatesForMosaic()

    expect(days.length).toBeGreaterThan(300)
    expect(new Set(days).size).toBe(days.length)
    expect(toTime(days[0]) - toTime(days[1])).toBe(24 * 60 * 60 * 1000)
  })

  it('首项为当前月最后一天, 末项为起点 (当月 1 号前推 52 周)', () => {
    const days = getDatesForMosaic()
    const now = new Date()

    expect(days[0]).toBe(toYmd(new Date(now.getFullYear(), now.getMonth() + 1, 0)))

    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    start.setDate(start.getDate() - 52 * 7)
    expect(days[days.length - 1]).toBe(toYmd(start))
  })
})

describe('getMosaicDays', () => {
  it('去掉上一年的当前月', () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    const days = getMosaicDays()
    expect(
      days.some(day => Number(day.slice(0, 4)) < year && Number(day.slice(5, 7)) === month)
    ).toBe(false)
    expect(days.length).toBeLessThan(getDatesForMosaic().length)
  })
})

describe('getMonthColumns', () => {
  it('记录每个月首次出现的列下标 (7 天为一列)', () => {
    const days = [
      '2026-11-30',
      ...Array.from({ length: 7 }, (_, index) => `2026-12-0${index + 1}`),
      '2026-12-08'
    ]

    expect(getMonthColumns(days)).toEqual({ 11: 0, 12: 0 })
  })

  it('同月重复出现不覆盖首次列', () => {
    const days = ['2026-12-30', '2026-12-31', '2027-01-01']

    expect(getMonthColumns(days)).toEqual({ 12: 0, 1: 0 })
  })

  it('跨月时按 7 天为一列计算下标', () => {
    const days = [
      ...Array.from({ length: 14 }, (_, index) => `2026-12-${String(index + 1).padStart(2, '0')}`),
      '2027-01-01'
    ]

    // 第 15 天落在第 3 列 (下标 2), 列宽写成 8 会得到 1
    expect(getMonthColumns(days)).toEqual({ 12: 0, 1: 2 })
  })

  it('空数组返回空对象', () => {
    expect(getMonthColumns([])).toEqual({})
  })
})

describe('getMosaicTotal', () => {
  it('累加区间内的次数, 缺失按 0', () => {
    expect(
      getMosaicTotal(['2026-12-01', '2026-12-02', '2026-12-03'], {
        '2026-12-01': 2,
        '2026-12-02': 3
      })
    ).toBe(5)
  })

  it('区间内无数据返回 0', () => {
    expect(getMosaicTotal(['2026-12-01'], {})).toBe(0)
  })
})

describe('不变量', () => {
  it('展示格子的年月段不重复, 且逐日递减', () => {
    const days = getMosaicDays()
    // 每个年月只允许连续出现一段: 跨年时上一年同月必须已被剔除, 否则月份刻度会漏一列
    const months = days.map(day => day.slice(0, 7))
    const segments = months.filter((month, index) => index === 0 || months[index - 1] !== month)

    expect(new Set(segments).size).toBe(segments.length)
    for (let i = 1; i < days.length; i += 1) {
      expect(toTime(days[i - 1]) - toTime(days[i])).toBe(24 * 60 * 60 * 1000)
    }
  })

  it('总数等于逐日求和, 支持小数与负值', () => {
    expect(
      getMosaicTotal(['2026-12-01', '2026-12-02'], { '2026-12-01': 1.5, '2026-12-02': -0.5 })
    ).toBe(1)
  })
})

describe('getMosaicFrame', () => {
  it('同一天内返回同一份缓存引用', () => {
    const first = getMosaicFrame()
    const second = getMosaicFrame()

    expect(second).toBe(first)
    expect(first.days.length).toBeGreaterThan(0)
    expect(first.monthColumns).toEqual(getMonthColumns(first.days))
  })

  it('跨天后重建缓存', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date(2026, 11, 1, 12))
    const firstDays = getMosaicFrame().days

    jest.setSystemTime(new Date(2026, 11, 2, 12))
    const frame = getMosaicFrame()

    // 缓存对象是原地复用的, 用 days 数组的引用变化判断是否重建
    expect(frame.days).not.toBe(firstDays)
    expect(frame.todayStr).toBe('2026-12-02')
    jest.useRealTimers()
  })
})
