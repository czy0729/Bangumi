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
import { Easing, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { PAD } from '@constants/device'
import { IOS } from '@constants/env'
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
  const target = useRef(fade ? visible : shown)
  const ready = useRef(shown)
  const mounted = useRef(false)

  const mask = useSharedValue(getOpacity(shown))
  const foreground = useSharedValue(getOpacity(shown))
  const translateY = useSharedValue(getPosition(animationType, shown, screenHeight))
  const preset = FADE_PRESETS[MODAL_FADE_PRESET]
  const scale = useSharedValue<number>(shown ? 1 : preset.initialScale)
  const focusMargin = useSharedValue(margin)
  const previousMargin = useRef(margin)

  const finish = useStableFn((id: number, next: boolean) => {
    if (!mounted.current || sequence.current !== id || visible !== next) return
    sequence.current += 1
    if (!next) {
      ready.current = false
      setMountId(0)
    }
    onAnimationEnd?.(next)
  })

  const animate = useStableFn((id: number, next: boolean) => {
    const opacity = getOpacity(next)
    const complete = (finished?: boolean) => {
      if (finished) finish(id, next)
    }
    if (!fade) {
      mask.value = timing(opacity, { duration: 250 })
      translateY.value = timing(
        getPosition(animationType, next, screenHeight),
        { duration: 250 },
        complete
      )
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
    foreground.value = timing(opacity, { duration: phase.foreground, easing })
    mask.value = timing(opacity, { duration: phase.mask, easing }, next ? undefined : complete)
    scale.value = timing(phase.target, { duration: phase.scale, easing }, next ? complete : undefined)
  })

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout
      if (!mounted.current || !target.current || ready.current || mountId !== sequence.current)
        return
      if (width <= 0 || height <= 0) return
      ready.current = true
      animate(mountId, true)
    },
    [animate, mountId]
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

    if (fade && !ready.current) {
      if (visible) {
        scale.value = preset.initialScale
        setMountId(id)
      } else {
        finish(id, false)
      }
      return
    }

    if (visible && !fade) setMountId(id)
    animate(id, visible)
  }, [animate, animationType, disabled, fade, finish, mask, preset.initialScale, scale, visible])

  useLayoutEffect(() => {
    if (disabled || previousMargin.current === margin) return
    previousMargin.current = margin
    focusMargin.value = fade && !ready.current ? margin : timing(margin, { duration: 280 })
  }, [disabled, fade, focusMargin, margin])

  const maskAnimatedStyle = useAnimatedStyle(() => ({ opacity: mask.value }))
  const contentAnimatedStyle = useAnimatedStyle(() => {
    if (fade) {
      // 居中布局下单侧 margin 只移动卡片中心一半距离。
      return {
        transform: [{ translateY: focusMargin.value / 2 }, { scale: scale.value }],
        ...(!layered && { opacity: foreground.value })
      } as const
    }
    return { transform: [{ translateY: translateY.value }], marginTop: focusMargin.value } as const
  })
  const focusStaticStyle: ViewStyle | undefined = focus ? { marginTop: margin } : undefined

  return {
    rendered: !!mountId,
    cardKey: fade ? mountId : undefined,
    disabled,
    handleLayout: fade ? handleLayout : undefined,
    maskAnimatedStyle,
    contentAnimatedStyle,
    focusStaticStyle,
    motion: { mask, foreground }
  }
}
