/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 在线人数弹窗: 图表坐标与公开在线分段统计
 */
import { D, D3 } from '@constants'
import {
  formatCount,
  getAxisLabels,
  getBadgeCounts,
  getChartBounds,
  getChartPoints,
  getChartY,
  getPeak,
  getChartPaths
} from '../utils'

import type { OnlinePoint } from '@stores/discovery/types'

function createPoint(ts: number, count: number): OnlinePoint {
  return { ts, count }
}

describe('formatCount', () => {
  it('千分位格式化整数', () => {
    expect(formatCount(66971)).toBe('66,971')
    expect(formatCount(0)).toBe('0')
  })
})

describe('getPeak', () => {
  it('获取峰值点', () => {
    const data = [createPoint(1, 10), createPoint(2, 30), createPoint(3, 20)]
    expect(getPeak(data)).toEqual({ index: 1, value: 30 })
    expect(getPeak([])).toEqual({ index: 0, value: 0 })
  })
})

describe('getChartBounds', () => {
  it('纵轴上下取整到阶梯值, 最低点不贴底', () => {
    const data = [createPoint(1, 54620), createPoint(2, 74511)]
    expect(getChartBounds(data)).toEqual({
      min: 50000,
      max: 75000,
      ticks: [50000, 60000, 70000]
    })
  })

  it('相同值返回单个刻度', () => {
    expect(getChartBounds([createPoint(1, 100)])).toEqual({
      min: 99,
      max: 101,
      ticks: [100]
    })
  })

  it('极差为 1 时步长仍为整数', () => {
    const data = [createPoint(1, 100), createPoint(2, 101)]
    expect(getChartBounds(data)).toEqual({
      min: 100,
      max: 102,
      ticks: [100, 101, 102]
    })
  })

  it('全 0 数据也有可用刻度', () => {
    expect(getChartBounds([createPoint(1, 0), createPoint(2, 0)])).toEqual({
      min: 0,
      max: 2,
      ticks: [0, 1, 2]
    })
  })

  it('奇数步长时上限仍为整数', () => {
    const data = [createPoint(1, 3), createPoint(2, 12)]
    expect(getChartBounds(data)).toEqual({
      min: 0,
      max: 15,
      ticks: [0, 5, 10, 15]
    })
  })
})

describe('getChartPoints / getChartY', () => {
  it('按数值比例映射 y 坐标', () => {
    const data = [createPoint(1, 0), createPoint(2, 100)]
    const points = getChartPoints(data, 100, 100, 0)

    expect(points[0]).toEqual({ x: 0, y: 100 })
    expect(points[1]).toEqual({ x: 100, y: 0 })
    expect(getChartY(50, 0, 100, 100, 0)).toBe(50)
  })

  it('宽度未测量时返回空数组', () => {
    expect(getChartPoints([createPoint(1, 10)], 0, 100, 0)).toEqual([])
  })
})

describe('getChartPaths', () => {
  it('生成阶梯折线与闭合面积路径', () => {
    const points = [
      { x: 0, y: 50 },
      { x: 50, y: 50 },
      { x: 100, y: 20 }
    ]

    expect(getChartPaths(points, 100)).toEqual({
      line: 'M0.0,50.0 H50.0 V50.0 H100.0 V20.0',
      area: 'M0.0,100 L0.0,50.0 H50.0 V50.0 H100.0 V20.0 L100.0,100 Z'
    })
  })

  it('少于两个点返回空路径', () => {
    expect(getChartPaths([{ x: 0, y: 10 }], 100)).toEqual({ line: '', area: '' })
  })
})

describe('getAxisLabels', () => {
  it('时间戳去重并均匀分布', () => {
    const data = Array.from({ length: 5 }, (_, index) => createPoint(1000 + index, index))
    const labels = getAxisLabels(data)

    expect(labels.map(item => item.key)).toEqual([1000, 1001, 1002, 1003, 1004])
  })
})

describe('getBadgeCounts', () => {
  const now = 1000000
  const toMs = (distance: number) => String((now - distance) * 1000)

  it('按 1 天 / 3 天统计, 超过 3 天不计入', () => {
    const onlines = {
      a: toMs(0),
      b: toMs(D - 1),
      c: toMs(D),
      d: toMs(D3 - 1),
      e: toMs(D3),
      f: toMs(D3 * 10),
      g: toMs(-100)
    }

    expect(getBadgeCounts(onlines, now)).toEqual({
      total: 5,
      success: 3,
      warning: 2
    })
  })

  it('空数据返回全 0', () => {
    expect(getBadgeCounts(undefined, now)).toEqual({
      total: 0,
      success: 0,
      warning: 0
    })
  })
})
