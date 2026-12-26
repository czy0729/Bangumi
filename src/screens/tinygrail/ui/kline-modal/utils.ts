/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import type { TinygrailKlineItem } from '@types'

/** 上月同日，超出当月天数时取月末 */
export function getMonthStart(now: Date = new Date()) {
  const last = new Date(now.getFullYear(), now.getMonth(), 0)
  const month = String(last.getMonth() + 1).padStart(2, '0')
  const day = String(Math.min(now.getDate(), last.getDate())).padStart(2, '0')
  return `${last.getFullYear()}-${month}-${day}`
}

/** 按接口时间合并同日成交 */
export function getDailyCandles(items: TinygrailKlineItem[]) {
  const daily: TinygrailKlineItem[] = []
  const trades = items.filter(
    item =>
      item?.Time &&
      item.Amount > 0 &&
      item.Price > 0 &&
      !(item.Low === 10 && item.Low !== item.High) &&
      [item.Begin, item.End, item.Low, item.High].every(Number.isFinite)
  )
  trades.sort((a, b) => (a.Time < b.Time ? -1 : a.Time > b.Time ? 1 : 0))
  for (const item of trades) {
    const date = item.Time.slice(0, 10)
    const prev = daily[daily.length - 1]
    if (prev?.Time !== date) {
      daily.push({ ...item, Time: date })
      continue
    }

    prev.End = item.End
    prev.High = Math.max(prev.High, item.High)
    prev.Low = Math.min(prev.Low, item.Low)
    prev.Amount += item.Amount
    prev.Price += item.Price
  }
  return daily
}

export function getChartScale(data: TinygrailKlineItem[], height: number) {
  const high = Math.max(...data.map(item => item.High))
  const low = Math.min(...data.map(item => item.Low))
  const maxAmount = Math.max(...data.map(item => item.Amount), 1)
  const ticks = high === low ? [high] : [high, (high + low) / 2, low]
  const y = (price: number) =>
    high === low ? height / 2 : 10 + ((high - price) / (high - low)) * (height - 20)
  return { ticks, y, maxAmount }
}
