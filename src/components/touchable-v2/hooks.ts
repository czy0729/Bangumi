/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 实例级点击间隔与滚动保护
 */
import { useRef } from 'react'
import { uiStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { CLICK_LOCK_MS } from '../touchable/ds'

import type { GestureResponderEvent } from 'react-native'
import type { Props } from '../touchable/types'

export function usePress(onPress: Props['onPress'], delay: boolean) {
  const nextPressAt = useRef(0)
  const handlePress = useStableFn((event: GestureResponderEvent) => {
    if (!onPress || uiStore.isScrolling) return

    if (delay) {
      const now = performance.now()
      if (now < nextPressAt.current) return
      nextPressAt.current = now + CLICK_LOCK_MS
    }

    // React 18 在微任务执行前可能已回收触摸事件。
    const { pageX, pageY } = event.nativeEvent
    Promise.resolve().then(() => onPress({ pageX, pageY }))
  })

  return onPress ? handlePress : undefined
}
