/*
 * @Author: czy0729
 * @Date: 2026-08-12 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 弹窗挂载、首次布局与进出场动画
 */
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Dimensions } from 'react-native'
import { Easing, useAnimatedStyle, useSharedValue, withDelay } from 'react-native-reanimated'
import { isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'
import { PAD } from '@constants/device'
import { ANDROID, IOS } from '@constants/env'
import { MODAL_FADE_PRESET } from '@src/config/app'
import { FADE_PRESETS, getFocusMargin, getOpacity, getPosition } from './utils'

import type { LayoutChangeEvent, ViewStyle } from 'react-native'
import type { Props } from './types'

export type ModalAnimationOptions = Pick<
  Props,
  'animationType' | 'animateAppear' | 'focus' | 'onAnimationEnd' | 'visible' | 'renderSurface'
>

export const useModalAnimation = ({
  animationType = 'slide-up',
  animateAppear = false,
  focus = false,
  onAnimationEnd,
  renderSurface,
  visible = false
}: ModalAnimationOptions) => {
  const screenHeight = Dimensions.get('window').height
  const focusRatio = PAD ? 0.24 : IOS ? 0.44 : 0.38
  const margin = focus ? getFocusMargin(screenHeight, focusRatio) : 0
  const disabled = isAnimationDisabled()
  const fade = animationType === 'fade'
  const layered = fade && !!renderSurface
  const shown = visible && (!animateAppear || disabled || animationType === 'none')
  const [mountId, setMountId] = useState(visible ? 1 : 0)
  const sequence = useRef(1)
  const target = useRef(visible)
  const ready = useRef(shown)
  const mounted = useRef(false)
  const timers = useTimerBag()

  const mask = useSharedValue(getOpacity(shown))
  const foreground = useSharedValue(getOpacity(shown))
  const offset = useSharedValue(getPosition(animationType, false, screenHeight))
  const preset = FADE_PRESETS[MODAL_FADE_PRESET]
  const scale = useSharedValue<number>(shown ? 1 : preset.initialScale)
  const focusMargin = useSharedValue(margin)
  const previousMargin = useRef(margin)

  const finish = useStableFn((id: number, next: boolean) => {
    if (!mounted.current || sequence.current !== id || visible !== next) return
    sequence.current += 1
    timers.cancel('slide')
    ready.current = next
    if (!next) setMountId(0)
    onAnimationEnd?.(next)
  })

  const guardSlide = useStableFn((id: number, next: boolean) => {
    // 布局事件或动画回调缺失时，只有当前批次能提交终态。
    timers.after(
      500,
      () => {
        if (!mounted.current || sequence.current !== id) return
        mask.value = getOpacity(next)
        finish(id, next)
      },
      'slide'
    )
  })

  const animate = useStableFn((id: number, next: boolean) => {
    const opacity = getOpacity(next)
    const complete = (finished?: boolean) => {
      if (finished) finish(id, next)
    }
    if (!fade) {
      guardSlide(id, next)
      const easing = next ? Easing.out(Easing.cubic) : Easing.in(Easing.quad)
      mask.value = timing(opacity, { duration: 250, easing }, complete)
      return
    }

    const phase = next ? preset.enter : preset.exit
    const easing =
      MODAL_FADE_PRESET === 'classic'
        ? next
          ? Easing.out(Easing.cubic)
          : Easing.in(Easing.quad)
        : next
          ? Easing.bezier(0.2, 0.8, 0.2, 1)
          : Easing.bezier(0.4, 0, 1, 1)
    const androidClassic = ANDROID && layered && MODAL_FADE_PRESET === 'classic'
    const gap = androidClassic && (!next || id === mountId) ? 60 : 0
    const fadeForeground = timing(opacity, {
      duration: phase.foreground - gap,
      easing: androidClassic ? (next ? Easing.out(Easing.quad) : Easing.linear) : easing
    })
    foreground.value = next && gap ? withDelay(gap, fadeForeground) : fadeForeground
    mask.value = timing(opacity, { duration: phase.mask, easing }, next ? undefined : complete)
    scale.value = timing(phase.target, { duration: phase.scale, easing }, next ? complete : undefined)
  })

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height, y } = event.nativeEvent.layout
      if (!mounted.current || !target.current || width <= 0 || height <= 0) return
      if (ready.current || mountId !== sequence.current) return
      if (!fade) offset.value = getPosition(animationType, false, screenHeight, y, height)
      ready.current = true
      animate(mountId, true)
    },
    [animate, animationType, fade, mountId, offset, screenHeight]
  )

  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useLayoutEffect(() => {
    if (target.current === visible) return
    target.current = visible
    const id = ++sequence.current
    if (disabled || animationType === 'none') {
      mask.value = getOpacity(visible)
      if (visible) setMountId(id)
      finish(id, visible)
      return
    }

    if (!ready.current) {
      if (visible) {
        if (fade) scale.value = preset.initialScale
        setMountId(id)
      } else {
        finish(id, false)
      }
      return
    }

    animate(id, visible)
  }, [animate, animationType, disabled, fade, finish, mask, preset.initialScale, scale, visible])

  useLayoutEffect(() => {
    if (visible && !fade && !ready.current && mountId === sequence.current) {
      guardSlide(mountId, true)
    }
  }, [fade, guardSlide, mountId, visible])

  useLayoutEffect(() => {
    if (disabled || previousMargin.current === margin) return
    previousMargin.current = margin
    focusMargin.value = ready.current ? timing(margin, { duration: 280 }) : margin
  }, [disabled, focusMargin, margin])

  const maskAnimatedStyle = useAnimatedStyle(() => ({ opacity: mask.value }))
  const contentAnimatedStyle = useAnimatedStyle(() => {
    if (fade) {
      // 居中布局下单侧 margin 只移动卡片中心一半距离。
      return {
        transform: [{ translateY: focusMargin.value / 2 }, { scale: scale.value }],
        ...(!layered && { opacity: foreground.value })
      } as const
    }
    const progress = mask.value
    const translateY = offset.value * (1 - progress) + focusMargin.value / 2
    return { transform: [{ translateY }], opacity: progress === 0 ? 0 : 1 } as const
  })
  const focusStaticStyle: ViewStyle | undefined = focus ? { marginTop: margin } : undefined

  return {
    rendered: !!mountId,
    cardKey: mountId,
    disabled,
    handleLayout,
    maskAnimatedStyle,
    contentAnimatedStyle,
    focusStaticStyle,
    motion: { mask, foreground }
  }
}
