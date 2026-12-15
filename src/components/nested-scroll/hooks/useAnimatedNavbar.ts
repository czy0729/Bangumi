/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:44:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-12-24 19:36:25
 */
import { useMemo } from 'react'
import { STATUS_BAR_HEIGHT } from '@styles'

import type { Animated } from 'react-native'

/**
 * @fork https://github.com/kanelloc/react-native-animated-header-scroll-view/blob/main/src/hooks/useAnimateNavbar.ts
 * */
export const useAnimatedNavbar = (
  scroll: Animated.Value,
  imageHeight: number,
  headerHeight: number
) =>
  useMemo(() => {
    const HEADER_HEIGHT_DIFFERENCE = imageHeight - headerHeight - STATUS_BAR_HEIGHT
    const headerOpacity = scroll.interpolate({
      inputRange: [0, HEADER_HEIGHT_DIFFERENCE * 0.75, HEADER_HEIGHT_DIFFERENCE],
      outputRange: [0, 0, 1],
      extrapolate: 'clamp'
    })
    const overflowHeaderOpacity = scroll.interpolate({
      inputRange: [0, HEADER_HEIGHT_DIFFERENCE * 0.75, HEADER_HEIGHT_DIFFERENCE],
      outputRange: [1, 1, 0],
      extrapolate: 'clamp'
    })

    return [headerOpacity, overflowHeaderOpacity]
  }, [headerHeight, imageHeight, scroll])
