/*
 * @Author: czy0729
 * @Date: 2026-12-28 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 标签来源切换时先淡出当前内容，再挂载新列表
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { isAnimationDisabled, timing } from '@utils'
import { WEB } from '@constants'

export function useTagSource(showUserTags: boolean) {
  const [displayUserTags, setDisplayUserTags] = useState(showUserTags)
  const switching = useRef(false)
  const opacity = useSharedValue(1)
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }))
  const immediate = WEB || isAnimationDisabled()

  useLayoutEffect(() => {
    if (immediate) return
    if (showUserTags === displayUserTags) {
      if (switching.current) opacity.value = timing(1, { duration: 110 })
      switching.current = false
      return
    }

    let current = true
    switching.current = true
    opacity.value = timing(0, { duration: 75 }, (finished?: boolean) => {
      if (finished && current) setDisplayUserTags(showUserTags)
    })
    return () => {
      current = false
    }
  }, [displayUserTags, immediate, opacity, showUserTags])

  return {
    /** 当前列表来源 */
    user: immediate ? showUserTags : displayUserTags,

    /** 滚动区域透明度 */
    fadeStyle
  }
}
