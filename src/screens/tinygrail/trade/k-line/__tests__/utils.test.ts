/*
 * @Author: czy0729
 * @Date: 2026-12-07 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 00:30:00
 *
 * K 线数据: 分组合并、补空行与截断
 */
import { getDateFormat, getKData, getStartDate, group, kLineData, mergeGroup } from '../utils'

/** 本地零点时间戳 */
const T0 = new Date('2026-12-05T00:00:00').getTime()

/** 单个成交记录 */
function item(offset: number, patch: Record<string, number> = {}) {
  return {
    time: T0 + offset,
    begin: 10,
    end: 12,
    low: 9,
    high: 13,
    amount: 5,
    ...patch
  }
}

describe('getStartDate', () => {
  it('把时间归到当天 00:00', () => {
    expect(getStartDate('2026-12-05 13:45')).toBe('2026-12-05 00:00')
  })
})

describe('getDateFormat', () => {
  it('输出 m-d H:i', () => {
    expect(getDateFormat(new Date('2026-12-05T13:45:00'))).toBe('12-05 13:45')
  })
})

describe('group', () => {
  it('同一区间合并到一组', () => {
    const groups = group([item(0), item(500)], 1000)

    expect(groups).toHaveLength(1)
    expect(groups[0].time).toBe(T0)
    expect(groups[0].empty).toBe(0)
    expect(groups[0].data).toHaveLength(2)
  })

  it('跨区间时记录中间空了几格', () => {
    const groups = group([item(0), item(3000)], 1000)

    expect(groups).toHaveLength(4)
    expect(groups[1]).toBeUndefined()
    expect(groups[3].empty).toBe(2)
  })
})

describe('mergeGroup', () => {
  it('取首尾价格与区间极值, 累加成交额', () => {
    const [merged] = mergeGroup([
      {
        time: T0,
        empty: 0,
        data: [
          { begin: 2, end: 3, low: 5, high: 8, amount: 1 },
          { begin: 1, end: 4, low: 6, high: 9, amount: 2 }
        ]
      }
    ])

    expect(merged).toMatchObject({
      time: T0,
      begin: 4,
      end: 2,
      low: 5,
      high: 9,
      amount: 3
    })
  })
})

describe('kLineData', () => {
  it('空档补零成交量的行, 时间按间隔递增', () => {
    // 间隔取 1 分钟: 时间格式只到分钟, 用毫秒级间隔会让三者格式化成同一个字符串
    const rows = kLineData(
      [
        { time: T0, empty: 0, begin: 2, end: 3, low: 4, high: 5, amount: 6 },
        { time: T0 + 120000, empty: 1, begin: 7, end: 8, low: 9, high: 10, amount: 11 }
      ],
      60000
    )

    expect(rows).toHaveLength(3)
    expect(rows.map(row => row.slice(1))).toEqual([
      [3, 2, 4, 5, 6],
      [8, 8, 8, 8, 0],
      [8, 7, 9, 10, 11]
    ])
    // 补的空档时间要按间隔递增, 而不是复用当前时间
    expect(rows.map(row => row[0])).toEqual([
      getDateFormat(T0),
      getDateFormat(T0 + 60000),
      getDateFormat(T0 + 120000)
    ])
  })
})

describe('getKData', () => {
  it('空数据返回空数组', () => {
    expect(getKData([])).toEqual([])
  })

  it('超过 100 条只保留最后 100 条', () => {
    const hour = 3600000
    // 接口给的 time 是 'YYYY-MM-DD HH:mm' 字符串, insertOrigin 里会做字符串截取
    const pad = (value: number) => String(value).padStart(2, '0')
    const timeStr = (offset: number) => {
      const date = new Date(T0 + offset)
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
        date.getHours()
      )}:${pad(date.getMinutes())}`
    }
    const data = Array.from({ length: 150 }, (_, index) => ({
      ...item(index * hour),
      time: timeStr(index * hour)
    }))
    const rows = getKData(data, hour)

    expect(rows).toHaveLength(100)
    // 首条应是第 51 条 (index 50) 的时间, 而不是最早的那条
    expect(rows[0][0]).toBe(getDateFormat(T0 + 50 * hour))
    expect(rows[99][0]).toBe(getDateFormat(T0 + 149 * hour))
  })

  it('按 4 小时分桶, 补平行与合并后的 OHLC 一致', () => {
    const hour = 3600000
    const pad = (value: number) => String(value).padStart(2, '0')
    const timeStr = (offset: number) => {
      const date = new Date(T0 + offset)
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
        date.getHours()
      )}:${pad(date.getMinutes())}`
    }
    const data = [
      { ...item(hour), begin: 10, end: 12, low: 9, high: 13, amount: 1 },
      { ...item(2 * hour), begin: 11, end: 13, low: 8, high: 14, amount: 2 },
      { ...item(9 * hour), begin: 12, end: 14, low: 7, high: 15, amount: 3 }
    ].map(row => ({ ...row, time: timeStr(row.time - T0) }))

    const rows = getKData(data, 4 * hour)

    expect(rows).toEqual([
      // 第一桶含 insertOrigin 的零值行; 首条成交的 amount 会被 insertOrigin 置 0
      [getDateFormat(T0), 0, 13, 0, 14, 2],
      // 空档补零
      [getDateFormat(T0 + 4 * hour), 12, 12, 12, 12, 0],
      [getDateFormat(T0 + 8 * hour), 12, 14, 7, 15, 3]
    ])
  })
})
