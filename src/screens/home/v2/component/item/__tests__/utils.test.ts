/*
 * @Author: czy0729
 * @Date: 2026-12-07 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 12:00:00
 *
 * 首页条目卡片: 季度推算、左侧文本与下一集信息
 */
jest.mock('@stores', () => ({
  _: { r: (value: number) => value },
  systemStore: {
    setting: { homeSortSink: false }
  }
}))

import { systemStore } from '@stores'
import { calcSeason, getLeftText, getNextInfo } from '../utils'

const setting = systemStore.setting as { homeSortSink: boolean }

beforeEach(() => {
  setting.homeSortSink = false
})

describe('calcSeason', () => {
  it('分界线前 10 天归入下一季', () => {
    expect(calcSeason('2026-03-21')).toEqual({ year: 2026, quarter: 1 })
    expect(calcSeason('2026-03-22')).toEqual({ year: 2026, quarter: 2 })
    expect(calcSeason('2026-06-22')).toEqual({ year: 2026, quarter: 3 })
  })

  it('12 月分界线后跨年', () => {
    expect(calcSeason('2026-12-21')).toEqual({ year: 2026, quarter: 4 })
    expect(calcSeason('2026-12-22')).toEqual({ year: 2027, quarter: 1 })
  })

  it('YYYY-MM / YYYY 按缺省 1 号处理', () => {
    expect(calcSeason('2026-04')).toEqual({ year: 2026, quarter: 2 })
    expect(calcSeason('2026')).toEqual({ year: 2026, quarter: 1 })
  })

  it('非法日期返回兜底值', () => {
    expect(calcSeason('')).toEqual({ year: 0, quarter: 1 })
    expect(calcSeason('not-a-date')).toEqual({ year: 0, quarter: 1 })
    // 2 月 30 日会被 Date 溢出到 3 月, 应判为非法
    expect(calcSeason('2026-02-30')).toEqual({ year: 0, quarter: 1 })
  })
})

describe('getLeftText', () => {
  it('动画显示年份与季度', () => {
    expect(getLeftText(2026, 1, 0, false, '动画')).toBe('2026 冬')
    expect(getLeftText(2026, 2, 0, false, '动画')).toBe('2026 春')
  })

  it('非动画只显示年份', () => {
    expect(getLeftText(2026, 1, 0, false, '书籍')).toBe('2026 年')
  })

  it('有未看集数时追加', () => {
    expect(getLeftText(2026, 2, 3, false, '动画')).toBe('2026 春 · 3 集未看')
    expect(getLeftText(2026, 2, 3, false, '书籍')).toBe('2026 年 · 3 集未看')
  })

  it('已下沉只在动画且无新集时追加', () => {
    setting.homeSortSink = true
    expect(getLeftText(2026, 1, 0, false, '动画')).toBe('2026 冬 · 已下沉')
    expect(getLeftText(2026, 1, 0, true, '动画')).toBe('2026 冬')
    expect(getLeftText(2026, 1, 0, false, '书籍')).toBe('2026 年')
  })

  it('年份缺失返回空串', () => {
    expect(getLeftText(0, 1, 3, false, '动画')).toBe('')
  })
})

describe('getNextInfo', () => {
  const NOW = new Date('2026-12-06T12:00:00Z')

  /** 以 NOW 的本地日期为基准生成 YYYY-MM-DD, 用例不依赖运行机器时区 */
  function localDate(offset: number) {
    const date = new Date(NOW)
    date.setDate(date.getDate() + offset)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
  }

  beforeAll(() => {
    jest.useFakeTimers()
  })

  beforeEach(() => {
    jest.setSystemTime(NOW)
  })

  afterAll(() => {
    jest.useRealTimers()
  })

  it('取第一个未开播的集数并标注天数', () => {
    const eps: any = [
      { sort: 1, airdate: localDate(-1) },
      { sort: 2, airdate: localDate(1) }
    ]

    expect(getNextInfo(eps)).toBe(`ep2 · ${localDate(1).slice(2)} (1 天后)`)
    expect(getNextInfo(eps, false)).toBe(`ep2 ${localDate(1).slice(2)} (1 天后)`)
  })

  it('当天开播的集数仍算未开播, 不标天数', () => {
    expect(getNextInfo([{ sort: 1, airdate: localDate(0) }] as any)).toBe(
      `ep1 · ${localDate(0).slice(2)}`
    )
  })

  it('前一天开播的集数视为已播', () => {
    expect(getNextInfo([{ sort: 1, airdate: localDate(-1) }] as any)).toBe('完结')
  })

  it('本地已跨日时不再返回 UTC 同一天的集数', () => {
    // 东八区下 17:00Z 已是次日 01:00, 12-04 的集数应视为已播; UTC 下同一时刻仍是 12-04
    const instant = new Date('2026-12-04T17:00:00Z')
    jest.setSystemTime(instant)

    const airdate = '2026-12-04'
    const localToday = `${instant.getFullYear()}-${String(instant.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(instant.getDate()).padStart(2, '0')}`

    expect(getNextInfo([{ sort: 1, airdate }] as any)).toBe(
      localToday === airdate ? `ep1 · ${airdate.slice(2)}` : '完结'
    )
  })

  it('天数按本地日历日计算', () => {
    expect(getNextInfo([{ sort: 3, airdate: localDate(3) }] as any)).toBe(
      `ep3 · ${localDate(3).slice(2)} (3 天后)`
    )
  })

  it('不完整日期按已播处理', () => {
    // 取下个月的 YYYY-MM: 允许缺日就会被当成 1 号而判为未开播, 只认完整日期则无法判断
    const nextMonth = new Date(NOW)
    nextMonth.setDate(nextMonth.getDate() + 32)
    const month = String(nextMonth.getMonth() + 1).padStart(2, '0')
    const partial = `${nextMonth.getFullYear()}-${month}`

    expect(getNextInfo([{ sort: 1, airdate: partial }] as any)).toBe('完结')
  })

  it('空列表返回空串', () => {
    expect(getNextInfo([])).toBe('')
  })
})
