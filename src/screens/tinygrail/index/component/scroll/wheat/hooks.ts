/*
 * @Author: czy0729
 * @Date: 2026-12-29 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 下拉蓄风与持仓卡边定位
 */
import { useEffect, useRef } from 'react'
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { ANDROID } from '@constants'
import { MAX_DEPTH } from '../snowfall/utils'
import { bend, forecast, grainPose, harvest, nextVisit, SETTLE, VISIT_DURATION } from './utils'

import type {
  GestureResponderEvent,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native'
import type { Props as SceneProps } from '../snowfall/types'
import type { WindScene } from '../types'
import type { GrainProps, Props, SheafProps } from './types'

export function useWindPull(
  scene: WindScene | false,
  clock: Props['clock'],
  target: SceneProps['target'],
  refresh: () => Promise<unknown>
) {
  const start = useRef(0)
  const drag = useSharedValue(0)
  const release = useSharedValue(-SETTLE)
  const plan = useSharedValue<ReturnType<typeof forecast> | null>(null)
  const enabled = scene === 'wheat'
  useEffect(() => {
    drag.value = 0
    release.value = -SETTLE
    plan.value = null
  }, [scene, drag, release, plan])

  useAnimatedReaction(
    () => (enabled ? clock.value : -1),
    now => {
      if (now < 0) return
      const current = plan.value
      if (!current || now >= current.gust + SETTLE) {
        plan.value = forecast(now, current?.visit)
      } else if (release.value >= current.start && release.value < current.gust) {
        plan.value = { ...current, gust: release.value }
      } else if (now >= current.visit + VISIT_DURATION) {
        plan.value = { ...current, visit: nextVisit(now) }
      }
    }
  )
  const blow = useStableFn((refreshing = false) => {
    drag.value = 0
    if (scene === 'afterSchool' && !refreshing) return
    const now = clock.value
    if (now - release.value >= 180) release.value = now
  })
  const onScrollBeginDrag = useStableFn(() => {
    drag.value = 1
  })
  const onScrollEndDrag = useStableFn(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (nativeEvent.contentOffset.y < -6) blow()
      else drag.value = 0
    }
  )
  const onTouchStart = useStableFn(({ nativeEvent }: GestureResponderEvent) => {
    start.current = target.value.visible === 1 ? nativeEvent.pageY : Infinity
    drag.value = 0
  })
  const onTouchMove = useStableFn(({ nativeEvent }: GestureResponderEvent) => {
    drag.value = Math.max(0, nativeEvent.pageY - start.current)
  })
  const onTouchEnd = useStableFn(() => {
    if (drag.value > 12) blow()
    else drag.value = 0
  })
  const onTouchCancel = useStableFn(() => {
    drag.value = 0
  })
  const onRefresh = useStableFn(() => {
    blow(true)
    return refresh()
  })
  const pull = useDerivedValue(() => {
    if (!scene || scene === 'sakura') return 0
    const distance = ANDROID ? drag.value : drag.value * target.value.pull
    return Math.min(1, distance / 84)
  })
  const state = useDerivedValue(() => {
    if (!scene || scene === 'sakura') {
      return { plan: null, pull: 0, release: -SETTLE }
    }
    return { plan: plan.value, pull: pull.value, release: release.value }
  })
  const handlers = ANDROID && { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel }
  const scrollProps = ANDROID
    ? { onRefresh }
    : { onScrollBeginDrag, onScrollEndDrag, ...(scene === 'afterSchool' && { onRefresh }) }
  return {
    /** 风力状态: 计划、蓄力进度与松手时刻 */
    state,
    /** Android 下拉手势回调 */
    handlers,
    /** 滚动容器回调 */
    scrollProps,
    /** 松手时刻 */
    release
  }
}

export function useSheaf({ clock, wind, sheaf }: SheafProps) {
  const { x } = sheaf
  return useAnimatedStyle(() => {
    const { plan, pull, release } = wind.value
    const angle = bend(clock.value, x, pull, plan, release)
    const light = Math.min(1, Math.max(0, (angle - 3) / 22))
    return {
      opacity: 1 - 0.24 * light,
      transform: [{ rotate: `${angle}deg` }]
    }
  })
}

export function useTail({ clock, wind }: Props) {
  return useAnimatedStyle(() => {
    const now = clock.value
    const { plan, pull, release } = wind.value
    const { reach, curl, hide, peek } = harvest(now, plan)
    const wag = Math.sin(now / 790) * (3 + 4 * Math.sin(now / 2300))
    const gust = bend(now, 0.84, pull, plan, release)
    const age = Math.max(0, now - release)
    const flick = Math.sin(Math.PI * Math.min(1, age / 820)) ** 2
    const lift = Math.min(1, Math.max(flick, (gust - 8) / 28))
    const idle = 1 - reach + peek
    const angle = -34 + (wag + 29 * lift) * idle - 9 * (reach - peek) + 23 * (curl - peek)
    return {
      transform: [
        { translateX: -12 * lift * idle },
        { translateY: 8 - 8 * lift * idle + 42 * (hide - peek) },
        { rotate: `${angle}deg` }
      ] as const
    }
  })
}

export function useApple({ clock, wind }: Props, width: GrainProps['width']) {
  return useAnimatedStyle(() => {
    const now = clock.value
    const { pull, release, plan } = wind.value
    const { roll, curl, hide, back } = harvest(now, plan)
    const age = Math.max(0, now - release)
    const bounce = Math.sin(Math.PI * Math.min(1, age / 1100)) ** 2
    const start = width.value * 0.12
    const travel = hide === 1 ? 0 : roll
    const lift = curl - hide
    const dx = (14 * pull + 9 * bounce) * (1 - travel) + (width.value - 52 - start) * travel
    return {
      opacity: 1 - hide + back,
      transform: [
        { translateX: start + dx + 10 * lift },
        { translateY: -2 * bounce - 15 * lift - 6 * Math.sin(Math.PI * back) },
        { rotate: `${dx * 8 + 4 * Math.sin(now / 970) + 75 * lift}deg` }
      ] as const
    }
  })
}

export function useBank(target: SceneProps['target']) {
  const width = useSharedValue(0)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  const bank = useAnimatedStyle(() => {
    const { edge, visible } = target.value
    return {
      opacity: edge > 0 && width.value ? visible : 0,
      transform: [{ translateY: edge - MAX_DEPTH * (1 - visible) }]
    }
  })
  return {
    /** 卡边容器动画 */
    bank,
    /** 卡边容器宽度 */
    width,
    /** 卡边容器布局回调 */
    onLayout
  }
}

export function useGrain({ clock, width, wind, index }: GrainProps) {
  return useAnimatedStyle(() => {
    const { plan } = wind.value
    const pose = plan && grainPose(clock.value, plan, index)
    if (!pose) return { opacity: 0 }
    const { x, dx, dy, tilt, opacity } = pose
    return {
      opacity: opacity * 0.84,
      transform: [
        { translateX: x * width.value + dx },
        { translateY: dy },
        { rotate: `${tilt}deg` }
      ] as const
    }
  })
}
