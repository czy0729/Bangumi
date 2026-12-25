/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 *
 * 小圣杯切面细进度条 (纯色 4px 尖角切面轨道)
 */
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { BAR } from '../mark'
import { COLOR_LINE, FACET } from '../theme'
import { TRACK_HEIGHT } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailBar({ percent, color, style }: Props) {
  const styles = memoStyles()
  const [trackWidth, setTrackWidth] = useState(0)
  const barHeight = TRACK_HEIGHT
  const capWidth = Math.round(barHeight / 2)
  const step = barHeight * 2
  const count = Math.ceil((trackWidth || 320) / step) + 1
  const diamonds = useMemo(() => {
    const r = barHeight / 2
    return Array.from({ length: count }, (_, i) => {
      const cx = i * step + r
      return `M${cx} 0L${cx + r} ${r}L${cx} ${barHeight}L${cx - r} ${r}Z`
    }).join('')
  }, [barHeight, count, step])
  const value = Math.max(0, Math.min(100, percent))
  const isFull = value >= 100
  const maxWidth = trackWidth > 0 && !isFull ? trackWidth - barHeight : undefined
  const track = _.select(...COLOR_LINE)
  const facetOpacity = _.select(...FACET.opacity)
  const facet = { fill: FACET.color, fillOpacity: facetOpacity }

  return (
    <View
      style={stl(styles.progress, style)}
      onLayout={event => setTrackWidth(event.nativeEvent.layout.width)}
    >
      <Svg width={capWidth} height={barHeight} viewBox='0 0 2 4' preserveAspectRatio='none'>
        <Path d={BAR.left} fill={track} />
      </Svg>
      <View style={styles.slot} />
      <Svg width={capWidth} height={barHeight} viewBox='0 0 2 4' preserveAspectRatio='none'>
        <Path d={BAR.right} fill={track} />
      </Svg>
      {value > 0 && (
        <View
          style={stl(styles.fill, { width: `${value}%` as const, minWidth: barHeight, maxWidth })}
        >
          <Svg width={capWidth} height={barHeight} viewBox='0 0 2 4' preserveAspectRatio='none'>
            <Path d={BAR.left} fill={color} />
            <Path d={BAR.leftFacet} {...facet} />
          </Svg>
          <View style={stl(styles.body, { backgroundColor: color })}>
            <Svg width='100%' height={barHeight}>
              <Path d={diamonds} fill={FACET.color} fillOpacity={facetOpacity} />
            </Svg>
            <Svg
              style={styles.glass}
              width='100%'
              height={barHeight}
              viewBox='0 0 100 4'
              preserveAspectRatio='none'
            >
              <Path d={BAR.bodyFacet} {...facet} />
            </Svg>
          </View>
          <Svg width={capWidth} height={barHeight} viewBox='0 0 2 4' preserveAspectRatio='none'>
            <Path d={BAR.right} fill={color} />
            <Path d={BAR.rightFacet} {...facet} />
          </Svg>
        </View>
      )}
    </View>
  )
}

export default observer(GrailBar)
