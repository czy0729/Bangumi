/*
 * @Author: czy0729
 * @Date: 2026-11-16 10:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 *
 * 收藏提交按钮，成功后在固定区域内翻转文案
 */
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Pressable } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { ActivityIndicator, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { timing } from '@utils'
import useTimerBag from '@utils/hooks/useTimerBag'
import { useFlipMotion } from './hooks'
import { getFlipColors, styles } from './styles'

import type { FlipBtnProps } from './types'

function FlipBtn({ disabled, flipLabel, flipKey, onSubmit, onFlipEnd }: FlipBtnProps) {
  const timers = useTimerBag()
  const [loading, setLoading] = useState(false)
  const pending = useSharedValue(0)
  const main = _.colorMain
  const { color, ink } = getFlipColors(flipLabel, 'main')

  useLayoutEffect(() => {
    if (flipLabel || !disabled) {
      setLoading(false)
      pending.value = 0
      return
    }
    return timers.after(160, () => {
      setLoading(true)
      pending.value = timing(1, { duration: 100 })
    })
  }, [disabled, flipLabel, pending, timers])

  const handleFinish = useCallback(() => {
    timers.after(720, () => onFlipEnd(flipKey), 'close')
  }, [flipKey, onFlipEnd, timers])
  useEffect(() => () => timers.cancel('close'), [flipKey, flipLabel, timers])

  const { progress, handlePressIn, handlePressOut, shellStyle, beforeStyle, resultStyle } =
    useFlipMotion(main, color, !!flipLabel, handleFinish)
  const textStyle = useAnimatedStyle(() => ({ opacity: 1 - pending.value }))
  const loadingStyle = useAnimatedStyle(() => ({ opacity: pending.value }))
  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.8 + 0.2 * Math.max(0, Math.min(1, (progress.value - 0.33) / 0.6)) }]
  }))

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={flipLabel || (loading ? '更新中' : '更新')}
      accessibilityState={{ busy: disabled && !flipLabel, disabled: disabled || !!flipLabel }}
      disabled={disabled || !!flipLabel}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onSubmit}
    >
      <Animated.View style={[styles.btn, shellStyle]}>
        <Animated.View style={[styles.face, beforeStyle]}>
          <Animated.View style={textStyle}>
            <Text type='__plain__'>更新</Text>
          </Animated.View>
          {loading && (
            <Animated.View style={[styles.face, loadingStyle]}>
              <ActivityIndicator color='white' size='small' />
            </Animated.View>
          )}
        </Animated.View>
        {!!flipLabel && (
          <Animated.View style={[styles.face, resultStyle]}>
            <Animated.View style={[styles.check, checkStyle]}>
              <Iconfont name='md-check' size={17} color={ink} />
            </Animated.View>
            <Text style={{ color: ink }}>{flipLabel}</Text>
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  )
}

export default observer(FlipBtn)
