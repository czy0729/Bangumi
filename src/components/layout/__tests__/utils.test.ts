/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import {
  getBreakpoint,
  getContainerMetrics,
  getGridMetrics,
  getLayoutMetrics,
  getSplitMetrics
} from '../utils'

describe('getBreakpoint', () => {
  it('按容器宽度边界划分档位', () => {
    expect(getBreakpoint(0)).toBe('compact')
    expect(getBreakpoint(599)).toBe('compact')
    expect(getBreakpoint(600)).toBe('medium')
    expect(getBreakpoint(899)).toBe('medium')
    expect(getBreakpoint(900)).toBe('expanded')
  })
})

describe('getLayoutMetrics', () => {
  it('宽度为 0 时标记尚未测量', () => {
    expect(getLayoutMetrics(0, 800)).toMatchObject({
      width: 0,
      height: 800,
      breakpoint: 'compact',
      measured: false
    })
  })

  it('完成测量后同时提供宽高与档位', () => {
    expect(getLayoutMetrics(768, 1024)).toMatchObject({
      width: 768,
      height: 1024,
      breakpoint: 'medium',
      measured: true
    })
  })

  it('负数尺寸归零，避免样式出现负值', () => {
    expect(getLayoutMetrics(-100, -20)).toMatchObject({
      width: 0,
      height: 0,
      measured: false
    })
  })
})

describe('getContainerMetrics', () => {
  it('手机宽度使用紧凑留白并占满可用宽度', () => {
    const metrics = getContainerMetrics({ width: 390 })
    expect(metrics).toMatchObject({
      breakpoint: 'compact',
      gutter: 16,
      contentWidth: 358
    })
  })

  it('平板宽度由策略最大宽度约束并居中', () => {
    const metrics = getContainerMetrics({ width: 1024, variant: 'default' })
    expect(metrics.breakpoint).toBe('expanded')
    expect(metrics.gutter).toBe(32)
    expect(metrics.contentWidth).toBe(720)
    expect(metrics.contentWidth).toBeLessThan(1024 - metrics.gutter * 2)
  })

  it('中等宽度平板的默认内容宽度小于大平板，保持平板留白感', () => {
    const medium = getContainerMetrics({ width: 768, variant: 'default' })
    const expanded = getContainerMetrics({ width: 1024, variant: 'default' })
    expect(medium.breakpoint).toBe('medium')
    expect(medium.contentWidth).toBeLessThan(expanded.contentWidth)
  })

  it('阅读策略比列表策略更窄', () => {
    const reading = getContainerMetrics({ width: 1024, variant: 'reading' })
    const list = getContainerMetrics({ width: 1024, variant: 'list' })
    expect(reading.contentWidth).toBeLessThan(list.contentWidth)
  })

  it('full 策略不限制最大宽度，内容宽度不超过可用空间', () => {
    const metrics = getContainerMetrics({ width: 1024, variant: 'full' })
    expect(metrics.maxWidth).toBe(Infinity)
    expect(metrics.contentWidth).toBe(960)
  })

  it('padded=false 时不扣减水平留白', () => {
    const metrics = getContainerMetrics({ width: 390, variant: 'full', padded: false })
    expect(metrics.gutter).toBe(0)
    expect(metrics.contentWidth).toBe(390)
  })

  it('窄到连左右留白都放不下时内容宽度不为负', () => {
    const metrics = getContainerMetrics({ width: 20 })
    expect(metrics.contentWidth).toBe(0)
  })

  it('自定义 gutter 与 maxWidth 优先于默认策略', () => {
    const metrics = getContainerMetrics({
      width: 1024,
      variant: 'default',
      gutter: 40,
      maxWidth: 500
    })
    expect(metrics.gutter).toBe(40)
    expect(metrics.maxWidth).toBe(500)
    expect(metrics.contentWidth).toBe(500)
  })
})

describe('getGridMetrics', () => {
  it('按最小单元格宽度计算可容纳列数', () => {
    expect(getGridMetrics({ width: 358, minItemWidth: 112, gap: 12 })).toEqual({
      columns: 2,
      itemWidth: 173,
      gap: 12
    })
  })

  it('列数受 maxColumns 上限约束', () => {
    const metrics = getGridMetrics({
      width: 1000,
      minItemWidth: 100,
      gap: 10,
      maxColumns: 4
    })
    expect(metrics.columns).toBe(4)
    expect(metrics.columns * metrics.itemWidth + (metrics.columns - 1) * metrics.gap).toBeLessThanOrEqual(
      1000
    )
  })

  it('容器窄于最小单元格宽度时仍保留单列且不超宽', () => {
    const metrics = getGridMetrics({ width: 80, minItemWidth: 120, gap: 12 })
    expect(metrics.columns).toBe(1)
    expect(metrics.itemWidth).toBe(80)
  })

  it('宽度为 0 时返回单列零宽，避免未测量前计算负宽度', () => {
    expect(getGridMetrics({ width: 0, minItemWidth: 112, gap: 12 })).toEqual({
      columns: 1,
      itemWidth: 0,
      gap: 12
    })
  })

  it('不同宽度下占用的总宽度不超过容器', () => {
    ;[320, 390, 600, 768, 1024, 1366].forEach(width => {
      const metrics = getGridMetrics({ width, minItemWidth: 112, gap: 12, maxColumns: 8 })
      const usedWidth = metrics.columns * metrics.itemWidth + (metrics.columns - 1) * metrics.gap
      expect(usedWidth).toBeLessThanOrEqual(width)
      expect(metrics.columns).toBeGreaterThanOrEqual(1)
    })
  })
})

describe('getSplitMetrics', () => {
  it('低于断点时退化为单栏', () => {
    const metrics = getSplitMetrics({ width: 700 })
    expect(metrics.twoPane).toBe(false)
    expect(metrics.leftWidth).toBe(700)
    expect(metrics.rightWidth).toBe(700)
  })

  it('达到断点后左右宽度与分隔线之和等于容器宽度', () => {
    const metrics = getSplitMetrics({ width: 720 })
    expect(metrics.twoPane).toBe(true)
    expect(metrics.leftWidth + metrics.rightWidth + metrics.dividerWidth).toBe(720)
    expect(metrics.leftWidth).toBeGreaterThan(0)
    expect(metrics.rightWidth).toBeGreaterThan(0)
  })

  it('左侧过宽时收缩左侧以保留右侧最小宽度', () => {
    const metrics = getSplitMetrics({ width: 800, leftWidth: 600, minRightWidth: 320 })
    expect(metrics.twoPane).toBe(true)
    expect(metrics.rightWidth).toBeGreaterThanOrEqual(320)
    expect(metrics.leftWidth + metrics.rightWidth + metrics.dividerWidth).toBe(800)
    expect(metrics.leftWidth).toBeLessThan(600)
  })

  it('自定义断点生效', () => {
    expect(getSplitMetrics({ width: 600, breakpoint: 600 }).twoPane).toBe(true)
    expect(getSplitMetrics({ width: 599, breakpoint: 600 }).twoPane).toBe(false)
  })

  it('达到断点但任一栏没有可用宽度时退回单栏', () => {
    expect(getSplitMetrics({ width: 0, breakpoint: 0 }).twoPane).toBe(false)
    expect(getSplitMetrics({ width: 720, minRightWidth: 719 })).toMatchObject({
      twoPane: false,
      leftWidth: 720,
      rightWidth: 720
    })
    expect(getSplitMetrics({ width: 720, leftWidth: 720, minRightWidth: 0 }).twoPane).toBe(false)
  })
})
