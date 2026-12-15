/*
 * @Author: czy0729
 * @Date: 2022-04-17 16:58:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 02:59:02
 */
import { useEffect, useMemo } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Component } from '../component'
import { Flex } from '../flex'
import { Text } from '../text'
import { memoStyles } from './styles'

import type { Props as ProgressProps } from './types'
export type { ProgressProps }

/** 进度条 */
export const Progress = observer(
  ({ width = 200, show = false, message = '请求中', current = 0, total = 1 }: ProgressProps) => {
    const w = useSharedValue(current / (total || 1))
    const barStyle = useAnimatedStyle(
      () =>
        ({
          width: withTiming(Number(w.value * width), {
            duration: 80,
            easing: Easing.linear
          })
        } as const)
    )

    useEffect(() => {
      w.value = current / (total || 1)
    }, [w, current, total])

    const styles = memoStyles()
    const progressStyle = useMemo(() => [styles.progress, { width }], [styles.progress, width])

    if (!show || !total) return null

    return (
      <Component id='component-progress'>
        <Flex style={progressStyle}>
          <Text size={13}>
            <Text size={13}>{message}</Text>
            <Text type='sub' size={11} lineHeight={13}>
              {' '}
              {current} / {total}
            </Text>
          </Text>
          <View style={styles.bar}>
            <Animated.View style={[styles.barActive, barStyle]} />
          </View>
        </Flex>
      </Component>
    )
  }
)

export default Progress
