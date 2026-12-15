/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 在线人数弹窗: 数值格式化、图表坐标与公开在线状态分段统计
 */
import { D, D3 } from '@constants'

import type { OnlinePoint } from '@stores/discovery/types'
import type { AxisLabel, BadgeCounts, ChartPoint } from './types'

/** 千分位格式化 */
export function formatCount(value: number): string {
  return String(Math.round(value || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** 秒级时间戳转本地 HH:mm */
export function formatTime(ts: number): string {
  const date = new Date(ts * 1000)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

/** 获取峰值点的下标与数值 */
export function getPeak(data: OnlinePoint[]): { index: number; value: number } {
  let index = 0
  let value = 0
  data.forEach((item, i) => {
    if (item.count > value) {
      value = item.count
      index = i
    }
  })
  return { index, value }
}

/** 获取最小在线人数 */
export function getMin(data: OnlinePoint[]): number {
  if (!data.length) return 0
  return data.reduce((min, item) => (item.count < min ? item.count : min), data[0].count)
}

/** 获取最大在线人数 */
export function getMax(data: OnlinePoint[]): number {
  if (!data.length) return 0
  return data.reduce((max, item) => (item.count > max ? item.count : max), data[0].count)
}

/** 生成纵轴整数域与刻度 (向下取整到 1/2/5 阶梯, 最低点不贴底) */
export function getChartBounds(data: OnlinePoint[]): {
  min: number
  max: number
  ticks: number[]
} {
  if (!data.length) return { min: 0, max: 0, ticks: [] }

  const rawMin = getMin(data)
  const rawMax = getMax(data)
  if (rawMax <= rawMin) {
    const value = Math.max(0, Math.round(rawMin))
    if (value <= 1) {
      return {
        min: 0,
        max: 2,
        ticks: [0, 1, 2]
      }
    }

    return {
      min: value - 1,
      max: value + 1,
      ticks: [value]
    }
  }

  const rough = (rawMax - rawMin) / 2
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1))))
  const rawStep = [1, 2, 5, 10].map(item => item * pow).find(item => item >= rough) || pow * 10
  const step = Math.max(1, Math.round(rawStep))
  const min = Math.floor(rawMin / step) * step
  const half = step % 2 === 0 ? step / 2 : step
  let max = Math.ceil(rawMax / half) * half
  if (max - min < step * 2) max = min + step * 2

  const ticks: number[] = []
  for (let value = min; value <= max + 1e-6; value += step) {
    ticks.push(Math.round(value))
  }
  return { min, max, ticks }
}

/** 将数值映射为纵坐标 (top 为顶部留白) */
export function getChartY(
  value: number,
  min: number,
  max: number,
  height: number,
  top: number
): number {
  const span = max - min
  if (!span) return top + (height - top) / 2
  const ratio = (value - min) / span
  return top + (1 - ratio) * (height - top)
}

/** 计算图表坐标 (y 轴向下, top 为顶部留白) */
export function getChartPoints(
  data: OnlinePoint[],
  width: number,
  height: number,
  top: number,
  min: number = getMin(data),
  max: number = getMax(data)
): ChartPoint[] {
  if (!data.length || width <= 0) return []

  const step = data.length > 1 ? width / (data.length - 1) : 0
  return data.map((item, index) => ({
    x: step * index,
    y: getChartY(item.count, min, max, height, top)
  }))
}

/** 生成阶梯折线与闭合面积路径 */
export function getChartPaths(
  points: ChartPoint[],
  height: number
): { line: string; area: string } {
  if (points.length < 2) return { line: '', area: '' }

  const first = points[0]
  const last = points[points.length - 1]
  let steps = ''
  for (let i = 1; i < points.length; i++) {
    const point = points[i]
    steps += ` H${point.x.toFixed(1)} V${point.y.toFixed(1)}`
  }

  return {
    line: `M${first.x.toFixed(1)},${first.y.toFixed(1)}${steps}`,
    area: `M${first.x.toFixed(1)},${height} L${first.x.toFixed(1)},${first.y.toFixed(1)}${steps} L${last.x.toFixed(1)},${height} Z`
  }
}

/** 获取均匀分布的横轴时间标签 */
export function getAxisLabels(data: OnlinePoint[], count: number = 5): AxisLabel[] {
  if (!data.length) return []

  const indexes = new Set<number>()
  const maxIndex = data.length - 1
  for (let i = 0; i < count; i++) {
    const divisor = Math.max(1, count - 1)
    indexes.add(Math.round((maxIndex * i) / divisor))
  }

  return Array.from(indexes).map(index => ({
    key: data[index].ts,
    text: formatTime(data[index].ts)
  }))
}

/** 按 1 天内 / 1 至 3 天统计公开在线人数 (超过 3 天不计入) */
export function getBadgeCounts(
  onlines: Record<string, string> | undefined,
  now: number
): BadgeCounts {
  const counts: BadgeCounts = {
    total: 0,
    success: 0,
    warning: 0
  }

  Object.values(onlines || {}).forEach(value => {
    const lastTS = Math.floor(Number(value) / 1000)
    if (!lastTS) return

    const distance = now - lastTS
    if (distance >= D3) return

    counts.total += 1
    if (distance < D) counts.success += 1
    else counts.warning += 1
  })

  return counts
}
