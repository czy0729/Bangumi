/*
 * @Author: czy0729
 * @Date: 2026-11-16 10:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 收藏提交按钮，成功后在固定区域内翻转文案
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pressable } from 'react-native'
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { ActivityIndicator, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { feedback, getType, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'
import { styles } from './styles'

import type { FlipBtnProps } from './types'

function FlipBtn({ disabled, flipLabel, flipKey, onSubmit, onFlipEnd }: FlipBtnProps) {
  const timers = useTimerBag()
  const [loading, setLoading] = useState(false)
  const confirmed = useRef(false)
  const progress = useSharedValue(0)
  const scale = useSharedValue(1)
  const pending = useSharedValue(0)
  const main = _.colorMain
  const type = getType(flipLabel, 'main')
  const ink = type === 'dropped' ? _.select(_.colorDesc, _.__colorPlain__) : _.__colorPlain__
  const color = {
    main,
    primary: _.colorPrimary,
    warning: _.colorWarning,
    wait: _.colorWait,
    dropped: _.select(_.colorBg, 'rgb(96, 96, 96)')
  }[type]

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

  useEffect(() => {
    if (!flipLabel) return
    if (!confirmed.current) {
      confirmed.current = true
      feedback()
    }
    let active = true
    progress.value = timing(1, { duration: 300, easing: Easing.linear }, finished => {
      if (active && finished) timers.after(720, () => onFlipEnd(flipKey), 'close')
    })
    return () => {
      active = false
      timers.cancel('close')
    }
  }, [flipKey, flipLabel, onFlipEnd, progress, timers])

  const handlePressIn = useStableFn(() => {
    scale.value = timing(0.975, { duration: 80 })
  })
  const handlePressOut = useStableFn(() => {
    scale.value = timing(1, { duration: 140 })
  })
  const shellStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [main, color]),
    transform: [{ scale: scale.value }]
  }))
  const beforeStyle = useAnimatedStyle(() => {
    const out = Math.min(1, progress.value / 0.4)
    return {
      opacity: 1 - out,
      transform: [{ perspective: 480 }, { translateY: -6 * out }, { rotateX: `${28 * out}deg` }]
    } as const
  })
  const textStyle = useAnimatedStyle(() => ({ opacity: 1 - pending.value }))
  const loadingStyle = useAnimatedStyle(() => ({ opacity: pending.value }))
  const resultStyle = useAnimatedStyle(() => {
    const remaining = Math.max(0, Math.min(1, (0.8 - progress.value) / 0.6)) ** 2
    return {
      opacity: 1 - remaining,
      transform: [
        { perspective: 480 },
        { translateY: 6 * remaining },
        { rotateX: `${-28 * remaining}deg` }
      ]
    } as const
  })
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
