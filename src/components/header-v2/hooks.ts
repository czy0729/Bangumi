/*
 * @Author: czy0729
 * @Date: 2026-08-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-19 18:11:59
 */
import { useEffect, useMemo, useRef } from 'react'
import {
  useAnimatedReaction,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { _, useStoreContextBridge } from '@stores'
import { useNavigation, useStableFn } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'
import {
  getHeaderTitleAlign,
  getHeaderTitleStyle,
  HEADER_TRANSITION_DURATION,
  HEADER_TRANSITION_HEIGHT
} from './utils'

import type { UseHeaderV2Options, UseHeaderV2Result } from './types'

/** HeaderV2 头部逻辑 */
export function useHeaderV2({
  headerRight,
  headerTitleAlign,
  headerTitleStyle
}: UseHeaderV2Options): UseHeaderV2Result {
  const navigation = useNavigation()
  const bridge = useStoreContextBridge()

  /** headerRight 多为内联函数, 经 ref 取最新实现, 使桥接后的渲染函数引用稳定 */
  const headerRightRef = useRef(headerRight)
  headerRightRef.current = headerRight
  const hasHeaderRight = !!headerRight

  /**
   * 原生头部渲染 headerRight 时位于 StoreContext.Provider 之外,
   * 需要包一层 Provider, 否则内部的 useStore 拿不到页面状态机
   */
  const bridgedHeaderRight = useMemo(() => {
    if (!hasHeaderRight) return undefined
    return bridge(() => headerRightRef.current?.())
  }, [bridge, hasHeaderRight])

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      headerTransparent: false,
      headerShadowVisible: false,
      headerRight: bridgedHeaderRight
    })
  }, [navigation, bridgedHeaderRight])

  const headerTitleAlignValue = getHeaderTitleAlign(headerTitleAlign, _.isPad)

  const headerTitleStyleValue = useMemo(
    () => getHeaderTitleStyle(headerTitleStyle, _.isPad),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [headerTitleStyle, _.isPad]
  )

  return { bridgedHeaderRight, headerTitleAlignValue, headerTitleStyleValue }
}

type HeaderFixedStore = {
  state: { fixed: boolean }
  setState: (state: { fixed: boolean }) => void
}

/** 页面级头部滚动进度, UI 线程同步 fixed 状态 */
export function useHeaderScroll($: HeaderFixedStore) {
  const scrollOffset = useSharedValue(0)
  const transitionProgress = useSharedValue(0)
  const syncFixed = useStableFn((fixed: boolean) => {
    if ($.state.fixed !== fixed) $.setState({ fixed })
  })
  useAnimatedReaction(
    () => scrollOffset.value > HEADER_TRANSITION_HEIGHT,
    (next, previous) => {
      if (next === previous) return
      transitionProgress.value = withTiming(next ? 1 : 0, {
        duration: HEADER_TRANSITION_DURATION
      })
      scheduleOnRN(syncFixed, next)
    }
  )
  return { scrollOffset, transitionProgress }
}
