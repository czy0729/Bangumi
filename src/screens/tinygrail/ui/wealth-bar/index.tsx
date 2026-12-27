/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 02:40:00
 *
 * 财富榜多段菱形构成进度条
 */
import { useId, useMemo, useState } from 'react'
import { View } from 'react-native'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { BAR } from '../mark'
import { COLOR_LINE, FACET } from '../theme'
import { WEALTH_BAR } from './ds'
import { styles } from './styles'
import { allocateWidths } from './utils'

import type { Props } from './types'

function hexagonPath(width: number, half: number, height: number) {
  return `M0 ${half}L${half} 0H${Math.max(half, width - half)}L${width} ${half}L${Math.max(half, width - half)} ${height}H${half}Z`
}

function WealthBar({ parts, total, max, proportional, size = 'sm', style }: Props) {
  const clipId = `wb${useId().replace(/:/g, '')}`
  const [railWidth, setRailWidth] = useState(0)
  const height = size === 'lg' ? WEALTH_BAR.largeHeight : WEALTH_BAR.height
  const half = height / 2
  const step = height * 2

  const active = parts.filter(
    part => Number.isFinite(part.value) && part.value > 0
  )
  const sum = active.reduce((acc, part) => acc + part.value, 0)
  const value = total === undefined ? sum : total

  const hasProgress = active.length > 0 && Number.isFinite(value) && value > 0
  const ratio = !hasProgress
    ? 0
    : max === undefined
      ? 1
      : max > 0
        ? Math.max(0, Math.min(1, value / max))
        : 0

  const fillWidth =
    ratio > 0
      ? railWidth > 0
        ? Math.min(railWidth, Math.max(height, railWidth * ratio))
        : height
      : 0
  const bodyWidth = Math.max(0, fillWidth - height)
  const widths = allocateWidths(
    active.map(part => part.value),
    proportional ? fillWidth : bodyWidth,
    proportional ? 0 : height
  )

  const diamonds = useMemo(() => {
    const count = Math.ceil((Math.max(railWidth, fillWidth) || 320) / step) + 1
    return Array.from({ length: count }, (_, i) => {
      const cx = i * step + half
      return `M${cx} 0L${cx + half} ${half}L${cx} ${height}L${cx - half} ${half}Z`
    }).join('')
  }, [fillWidth, half, height, railWidth, step])

  const slotColor = _.select(...COLOR_LINE)
  const facetColor = FACET.color
  const facetOpacity = _.select(...FACET.opacity)
  const scale = height / 4

  const tip = proportional ? 0 : half
  let offset = tip
  const segments = active.map((part, index) => {
    const x = index === 0 ? 0 : offset
    const end = offset + (widths[index] ?? 0)
    offset = end
    return {
      color: part.color,
      key: part.key ?? index,
      x,
      width: end - x + (index === active.length - 1 ? tip : 0.5)
    }
  })

  return (
    <View
      style={stl({ height }, style)}
      onLayout={event => setRailWidth(event.nativeEvent.layout.width)}
    >
      {railWidth > 0 && (
        <Svg
          style={styles.trackSvg}
          width={railWidth}
          height={height}
          viewBox={`0 0 ${railWidth} ${height}`}
          pointerEvents='none'
        >
          <Path
            d={hexagonPath(railWidth, half, height)}
            fill={slotColor}
          />
        </Svg>
      )}
      {hasProgress && ratio > 0 && (
        <View
          style={stl(styles.fill, { width: fillWidth, height })}
          pointerEvents='none'
        >
          <Svg
            width={fillWidth}
            height={height}
            viewBox={`0 0 ${fillWidth} ${height}`}
          >
            <Defs>
              <ClipPath id={clipId}>
                <Path d={hexagonPath(fillWidth, half, height)} />
              </ClipPath>
            </Defs>
            <G clipPath={`url(#${clipId})`}>
              {segments.map(seg => (
                <Rect
                  key={seg.key}
                  x={seg.x}
                  y={0}
                  width={seg.width}
                  height={height}
                  fill={seg.color}
                />
              ))}
              <Path d={diamonds} fill={facetColor} fillOpacity={facetOpacity} />
              <G
                transform={`translate(${half} 0) scale(${bodyWidth / 100} ${scale})`}
              >
                <Path
                  d={BAR.bodyFacet}
                  fill={facetColor}
                  fillOpacity={facetOpacity}
                />
              </G>
              <G transform={`scale(${scale})`}>
                <Path
                  d={BAR.leftFacet}
                  fill={facetColor}
                  fillOpacity={facetOpacity}
                />
              </G>
              <G transform={`translate(${fillWidth - half} 0) scale(${scale})`}>
                <Path
                  d={BAR.rightFacet}
                  fill={facetColor}
                  fillOpacity={facetOpacity}
                />
              </G>
            </G>
          </Svg>
        </View>
      )}
    </View>
  )
}

export default observer(WealthBar)
