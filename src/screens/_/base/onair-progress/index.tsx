/*
 * @Author: czy0729
 * @Date: 2022-11-21 07:17:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 17:50:46
 */
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { memoStyles } from './styles'

import type { ActiveProps, Props as OnairProgressProps } from './types'
export type { OnairProgressProps }

const Active = observer(({ initial, percent, height }: ActiveProps) => {
  const progress = useSharedValue(initial)
  useEffect(() => {
    progress.value = withTiming(percent, { duration: 120 })
  }, [percent, progress])
  const animatedStyle = useAnimatedStyle(() => ({ width: `${progress.value}%` as const }))
  return <Animated.View style={[memoStyles().progressActive, animatedStyle, { height }]} />
})

/** 放送进度条 */
export const OnairProgress = observer(
  ({ epStatus = 0, current = 0, total = 0, defaultTotal = 12, height = 7 }: OnairProgressProps) => {
    const totalPercent = Math.min(
      (Math.floor(Number(epStatus || 0)) / Math.floor(total || defaultTotal)) * 100,
      100
    )
    const currentPercent = Math.min(
      (Math.floor(current || 0) / Math.floor(total || defaultTotal)) * 100,
      100
    )
    const percent = totalPercent ? Math.max(totalPercent, 2) : 0
    const [initial] = useState(percent)
    const [animated, setAnimated] = useState(false)
    useEffect(() => {
      if (!animated && percent !== initial) setAnimated(true)
    }, [animated, initial, percent])

    const styles = memoStyles()

    return (
      <Component
        id='base-onair-progress'
        style={[
          styles.progress,
          {
            height
          }
        ]}
      >
        <View
          style={[
            styles.progressBar,
            {
              width: `${currentPercent ? Math.max(currentPercent, 2) : 0}%`,
              height
            }
          ]}
        />
        {animated || initial !== percent ? (
          <Active initial={initial} percent={percent} height={height} />
        ) : (
          <View style={[styles.progressActive, { width: `${percent}%`, height }]} />
        )}
      </Component>
    )
  }
)

export default OnairProgress
