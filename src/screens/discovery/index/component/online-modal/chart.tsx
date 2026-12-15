/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 24 小时在线人数阶梯折线面积图 (SVG 绘制, 支持触摸查看节点)
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import {
  CHART_BOTTOM,
  CHART_COLORS,
  CHART_HEIGHT,
  CHART_TOP,
  LINE_WIDTH,
  PEAK_DOT_SIZE,
  TOOLTIP_WIDTH
} from './ds'
import { memoStyles } from './styles'
import {
  formatCount,
  formatTime,
  getAxisLabels,
  getChartBounds,
  getChartPoints,
  getChartY,
  getPeak,
  getChartPaths
} from './utils'

import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native'
import type { AxisLabel, ChartProps } from './types'

function Chart({ data }: ChartProps) {
  const styles = memoStyles()
  const colorArea = _.select(CHART_COLORS.light.area, CHART_COLORS.dark.area)
  const colorLine = _.select(CHART_COLORS.light.line, CHART_COLORS.dark.line)
  const colorPeak = _.select(CHART_COLORS.light.peak, CHART_COLORS.dark.peak)
  const colorGrid = _.select(CHART_COLORS.light.grid, CHART_COLORS.dark.grid)
  const colorActive = _.select(CHART_COLORS.light.active, CHART_COLORS.dark.active)
  const colorChartBg = _.select(CHART_COLORS.light.background, CHART_COLORS.dark.background)
  const [width, setWidth] = useState(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const next = Math.floor(event.nativeEvent.layout.width)
    setWidth(prev => (prev === next ? prev : next))
  })
  const handleMove = useStableFn((event: GestureResponderEvent) => {
    if (!width || !data.length) return

    const x = Math.min(Math.max(event.nativeEvent.locationX, 0), width)
    const next = Math.round((x / width) * (data.length - 1))
    setActiveIndex(prev => (prev === next ? prev : next))
  })
  const handleLeave = useStableFn(() => {
    setActiveIndex(null)
  })

  const peak = getPeak(data)
  const { min, max, ticks } = getChartBounds(data)
  const axisTicks = ticks.filter(tick => tick > min && tick < max)
  const baseHeight = CHART_HEIGHT - CHART_BOTTOM
  const points = getChartPoints(data, width, baseHeight, CHART_TOP, min, max)
  const labels: AxisLabel[] = getAxisLabels(data)
  const paths = getChartPaths(points, baseHeight)
  const peakPoint = points[peak.index]
  const activePoint = activeIndex === null ? null : points[activeIndex]
  const activeItem =
    activeIndex === null || !data[activeIndex] ? null : data[activeIndex]
  const peakLeft = Math.min(
    Math.max((peakPoint?.x || 0) - 48, 0),
    Math.max(width - 96, 0)
  )
  const tooltipLeft = activePoint
    ? Math.min(
        Math.max(activePoint.x - TOOLTIP_WIDTH / 2, 0),
        Math.max(width - TOOLTIP_WIDTH, 0)
      )
    : 0
  const tooltipTop = activePoint
    ? activePoint.y > 46
      ? activePoint.y - 44
      : activePoint.y + 10
    : 0

  return (
    <View>
      <View style={styles.chartRow}>
        <View style={styles.axisY}>
          {axisTicks.map(tick => {
            const y = getChartY(tick, min, max, baseHeight, CHART_TOP)
            return (
              <Text
                key={tick}
                style={stl(styles.axisYText, styles.axisLabel, {
                  top: Math.min(Math.max(y - 6, 0), baseHeight - 12)
                })}
                size={10}
              >
                {formatCount(tick)}
              </Text>
            )
          })}
        </View>
        <View
          style={styles.plot}
          onLayout={handleLayout}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={handleMove}
          onResponderMove={handleMove}
          onResponderRelease={handleLeave}
          onResponderTerminate={handleLeave}
        >
          {width > 0 && points.length > 1 && (
            <>
              <Svg width={width} height={CHART_HEIGHT} pointerEvents='none'>
                {axisTicks.map(tick => {
                  const y = getChartY(tick, min, max, baseHeight, CHART_TOP)
                  return (
                    <Line
                      key={`grid-${tick}`}
                      x1={0}
                      y1={y}
                      x2={width}
                      y2={y}
                      stroke={colorGrid}
                      strokeDasharray='3 3'
                      strokeWidth={1}
                    />
                  )
                })}
                <Path d={paths.area} fill={colorArea} />
                <Path
                  d={paths.line}
                  fill='none'
                  stroke={colorLine}
                  strokeWidth={LINE_WIDTH}
                  strokeLinejoin='round'
                />
                {peakPoint && (
                  <Circle
                    cx={peakPoint.x}
                    cy={peakPoint.y}
                    r={PEAK_DOT_SIZE / 2}
                    fill={colorPeak}
                  />
                )}
                {activePoint && (
                  <>
                    <Line
                      x1={activePoint.x}
                      y1={0}
                      x2={activePoint.x}
                      y2={baseHeight}
                      stroke={colorActive}
                      strokeDasharray='4 4'
                      strokeWidth={1}
                    />
                    <Circle
                      cx={activePoint.x}
                      cy={activePoint.y}
                      r={4}
                      fill={colorLine}
                      stroke={colorChartBg}
                      strokeWidth={2}
                    />
                  </>
                )}
              </Svg>
              {peakPoint && (
                <View
                  style={stl(styles.peakLabel, {
                    left: peakLeft,
                    top: Math.max(peakPoint.y - 20, 0)
                  })}
                  pointerEvents='none'
                >
                  <Text style={styles.axisLabel} size={10} numberOfLines={1}>
                    峰值 {formatCount(peak.value)}
                  </Text>
                </View>
              )}
              {activePoint && activeItem && (
                <View
                  style={stl(styles.tooltip, {
                    left: tooltipLeft,
                    top: tooltipTop
                  })}
                  pointerEvents='none'
                >
                  <Text style={styles.tooltipText} size={11} bold numberOfLines={1}>
                    {formatTime(activeItem.ts)} · {formatCount(activeItem.count)}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>
      <Flex style={styles.axisX} justify='between'>
        {labels.map(item => (
          <Text key={item.key} style={styles.axisLabel} size={10}>
            {item.text}
          </Text>
        ))}
      </Flex>
    </View>
  )
}

export default observer(Chart)
