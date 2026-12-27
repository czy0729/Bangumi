/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 经典烟花时间轴与震动
 */
import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { useAppState, useStableFn, useTimerBag } from '@utils/hooks'
import { feedback } from '@utils/ui'
import { USE_NATIVE_DRIVER } from '@constants'
import { qualifiesForFireworks } from '../utils'
import { ASCENT } from '../ds'
import { createBursts, DURATION } from './ds'

import type { FireworksResult } from '../utils'
import type { Props } from './types'

export function useRefineFireworks(result: FireworksResult | undefined, animated: boolean) {
  const active = useAppState()
  const [stage, setStage] = useState<'pending' | 'fireworks' | 'revealed'>('pending')
  const enabled = animated && active
  const onReveal = useStableFn(() => {
    if (!result) return
    const next = enabled && qualifiesForFireworks(result) ? 'fireworks' : 'revealed'
    setStage(current => (current === 'pending' ? next : current))
  })
  const onFinish = useStableFn(() => setStage('revealed'))

  useEffect(() => {
    if (result && !enabled) onFinish()
  }, [enabled, result, onFinish])

  return {
    revealed: stage !== 'pending' || !animated,
    playing: enabled && stage === 'fireworks',
    onReveal,
    onFinish
  }
}

export function useSvgFireworks(onFinish: Props['onFinish']) {
  const [clock] = useState(() => new Animated.Value(0))
  const [bursts] = useState(createBursts)
  const timers = useTimerBag()

  useEffect(() => {
    const animation = Animated.timing(clock, {
      toValue: DURATION,
      duration: DURATION,
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: USE_NATIVE_DRIVER
    })
    animation.start(({ finished }) => {
      if (finished) onFinish()
    })
    bursts.forEach(({ delay }, index) => {
      timers.after(delay + ASCENT, () => feedback(index < bursts.length - 1))
    })
    return () => {
      timers.clear()
      animation.stop()
    }
  }, [bursts, clock, onFinish, timers])

  return { clock, bursts }
}
