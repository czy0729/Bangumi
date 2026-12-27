/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 *
 * 收藏按钮按压与翻面动效
 */
import { useEffect, useRef } from 'react'
import { Easing, interpolateColor, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { feedback, isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'

export function useFlipMotion(
  from: string,
  to: string,
  flipping: boolean,
  onFinish: () => void,
  onBoxPress?: () => void
) {
  const box = !!onBoxPress
  const timers = useTimerBag()
  const progress = useSharedValue(0)
  const scale = useSharedValue(1)
  const confirmed = useRef(false)
  const press = useRef<{ accepted: boolean } | null>(null)
  const activate = useStableFn(() => onBoxPress?.())

  useEffect(() => {
    return () => {
      press.current = null
    }
  }, [])

  useEffect(() => {
    if (!flipping) {
      if (confirmed.current) {
        confirmed.current = false
        progress.value = 0
      }
      return
    }
    let active = true
    const start = () => {
      if (!confirmed.current) {
        confirmed.current = true
        feedback()
      }
      progress.value = timing(1, { duration: box ? 480 : 300, easing: Easing.linear }, finished => {
        if (active && finished) onFinish()
      })
    }
    if (box && !isAnimationDisabled()) timers.after(240, start, 'flip')
    else start()
    return () => {
      active = false
      timers.cancel('flip')
    }
  }, [box, flipping, onFinish, progress, timers])

  const handlePressIn = useStableFn(() => {
    if (box) press.current = { accepted: false }
    scale.value = timing(0.975, { duration: 80 })
  })
  const handlePressOut = useStableFn(() => {
    const current = press.current
    if (!current) {
      scale.value = timing(1, { duration: 140 })
      return
    }
    scale.value = timing(1, { duration: 100 }, finished => {
      if (press.current !== current) return
      press.current = null
      if (finished && current.accepted) activate()
    })
  })
  const handlePress = useStableFn(() => {
    // 快速点按时 onPress 可能早于 onPressOut，无障碍点击可能只有 onPress。
    if (press.current) press.current.accepted = true
    else activate()
  })
  const shellStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [from, to]),
    transform: [{ scale: scale.value }]
  }))
  const beforeStyle = useAnimatedStyle(() => {
    const out = Math.min(1, progress.value / 0.4)
    return {
      opacity: 1 - out,
      transform: [{ perspective: 480 }, { translateY: -6 * out }, { rotateX: `${28 * out}deg` }]
    } as const
  })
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

  return { progress, handlePressIn, handlePressOut, handlePress, shellStyle, beforeStyle, resultStyle }
}
