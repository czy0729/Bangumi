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
import { useTimerBag } from '@utils/hooks'
import { feedback } from '@utils/ui'
import { USE_NATIVE_DRIVER } from '@constants'
import { ASCENT } from '../ds'
import { createBursts, DURATION } from './ds'

import type { Props } from './types'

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
