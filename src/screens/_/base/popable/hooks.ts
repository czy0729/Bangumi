/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { useEffect, useState } from 'react'
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { TRANSLATE_OFFSET } from '@components/popover-content/ds'
import { timing } from '@utils'
import { useSafeAreaFrame, useSafeAreaInsets } from '@utils/thirdParty/safe-area'
import { getOverlayPosition } from '@utils/ui/anchor'
import { DURATION_POPOVER, IMG_HEIGHT } from '@constants'

import type { Props } from './types'

export function usePopable({ y, visible }: Pick<Props, 'y' | 'visible'>) {
  const { height } = useSafeAreaFrame()
  const insets = useSafeAreaInsets()
  const { top, showAbove } = getOverlayPosition(y, IMG_HEIGHT, insets.top, height - insets.bottom)
  const [mounted, setMounted] = useState(visible)
  const progress = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      setMounted(true)
      progress.value = timing(1, { duration: DURATION_POPOVER })
      return
    }

    let active = true
    progress.value = timing(0, { duration: DURATION_POPOVER }, finished => {
      if (active && finished) setMounted(false)
    })
    return () => {
      active = false
    }
  }, [visible, progress])

  const offset = showAbove ? TRANSLATE_OFFSET : -TRANSLATE_OFFSET
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * offset }]
  }))

  return { top, animatedStyle, mounted: visible || mounted }
}
