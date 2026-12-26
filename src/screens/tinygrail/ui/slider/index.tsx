/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:53:19
 *
 * 宝石滑条
 */
import { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Slider, Text } from '@components'
import { SLIDER_CAPTION } from '../theme'
import { INSET, MARKS } from './ds'
import { memoStyles } from './styles'

import type { Props, SliderValueProps } from './types'

export function canSlide(max: number, min: number = 0) {
  return Number.isFinite(max) && max > min
}

export const SliderValue = observer(function SliderValue({ max, min, children }: SliderValueProps) {
  const styles = memoStyles()
  return (
    <Text
      type='tinygrailPlain'
      style={canSlide(max, min) ? styles.activeValue : styles.value}
      {...SLIDER_CAPTION}
      bold
    >
      {children}
    </Text>
  )
})

/** 原生滑条负责触摸与辅助功能，宝石和刻度按同一数值绘制。 */
function GrailSlider({ label, value, min = 0, max, step = 1, color, onChange }: Props) {
  const styles = memoStyles()
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState(false)
  const [revision, setRevision] = useState(0)
  const draggingRef = useRef(false)
  const emittedRef = useRef<number | null>(null)
  const syncRef = useRef({ value: 0, limit: 0, min: 0, disabled: false })
  const disabled = !canSlide(max, min)
  const limit = disabled ? min : max
  const current = Math.min(limit, Math.max(min, Number(value) || 0))
  const ratio = disabled ? 0 : (current - min) / (limit - min)
  const length = Math.max(0, width - INSET * 2)
  const x = INSET + length * ratio
  const accent = disabled ? styles.tick.color : color

  useEffect(() => {
    const prev = syncRef.current
    if (
      prev.value === current &&
      prev.limit === limit &&
      prev.min === min &&
      prev.disabled === disabled
    ) {
      return
    }
    syncRef.current = { value: current, limit, min, disabled }
    if (draggingRef.current) return
    if (current === emittedRef.current) {
      emittedRef.current = null
      return
    }
    setRevision(value => value + 1)
  }, [current, disabled, limit, min])

  return (
    <View style={styles.root} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <Slider
        key={revision}
        style={styles.control}
        accessibilityLabel={label}
        accessibilityValue={{ min, max: limit, now: current }}
        value={current}
        min={min}
        max={disabled ? min + step : max}
        step={step}
        disabled={disabled}
        minimumTrackTintColor='transparent'
        maximumTrackTintColor='transparent'
        thumbTintColor='transparent'
        onSlidingStart={() => {
          draggingRef.current = true
          setActive(true)
        }}
        onChange={next => {
          emittedRef.current = next
          onChange(next)
        }}
        onAfterChange={next => {
          draggingRef.current = false
          emittedRef.current = next ?? null
          setActive(false)
          if (!disabled && next != null && next !== current) onChange(next)
        }}
      />
      {length > 0 && (
        <View style={styles.art} pointerEvents='none' accessible={false}>
          <Svg width={width} height={44}>
            <Rect
              x={INSET}
              y={20}
              width={length}
              height={4}
              rx={2}
              fill={styles.rail.backgroundColor}
            />
            <Rect x={INSET} y={20} width={length * ratio} height={4} rx={2} fill={accent} />
            {MARKS.map(mark => (
              <G key={mark} transform={`translate(${INSET + mark * length} 22)`}>
                <Path
                  d='M0 -5 5 0 0 5 -5 0Z'
                  fill={mark <= ratio ? accent : styles.tick.color}
                  stroke={styles.rail.backgroundColor}
                  strokeWidth={1.2}
                />
                <Circle r={1.3} fill={styles.rail.backgroundColor} />
              </G>
            ))}
            <G transform={`translate(${x} 22)`}>
              <Circle r={active ? 15 : 12} fill={accent} opacity={active ? 0.24 : 0.12} />
              <Path d='M0 -13 11 0 0 13 -11 0Z' fill={styles.gemRim.color} />
              <Path
                d='M0 -11 9 0 0 11 -9 0Z'
                fill={accent}
                stroke={styles.gemStroke.color}
                strokeWidth={1}
              />
              <Path d='M-8 0 0 -10 0 0Z' fill={styles.gemLight.color} opacity={0.48} />
              <Path d='M0 0 8 0 0 10Z' fill={styles.gemShade.color} opacity={0.42} />
              <Path
                d='M0 -6 1.5 -1.5 5 0 1.5 1.5 0 6 -1.5 1.5 -5 0 -1.5 -1.5Z'
                fill={styles.gemSparkle.color}
              />
            </G>
          </Svg>
        </View>
      )}
    </View>
  )
}

export default observer(GrailSlider)
