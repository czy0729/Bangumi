/*
 * @Author: czy0729
 * @Date: 2026-08-12 06:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 面板可见性、关闭生命周期与位移动画
 */
import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { Easing, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { NavigationContext } from '@react-navigation/native'
import { _ } from '@stores'
import { isAnimationDisabled, timing } from '@utils'
import { useBackHandler, useStableFn } from '@utils/hooks'
import { IOS, WEB } from '@constants'
import { OVERDRAG, SPRING } from './ds'
import { getCloseDuration } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Props, SheetMotion } from './types'

export function useActionSheet({
  show = false,
  height = 480,
  autoHeight,
  backgroundColor,
  onClose
}: Pick<Props, 'show' | 'height' | 'autoHeight' | 'backgroundColor' | 'onClose'>) {
  const navigation = useContext(NavigationContext)
  const disabled = isAnimationDisabled()
  const [showValue, setShow] = useState(show)
  const [closing, setClosing] = useState(false)
  const [measured, setMeasured] = useState(0)
  const sequence = useRef(0)
  const current = useRef(0)
  const session = useSharedValue(0)
  const position = useSharedValue(disabled || (WEB && show) ? 0 : 1)
  const calcHeight = Math.min(
    Math.floor(height * _.device(1, 1.4)) || Math.floor(_.window.height * 0.5),
    Math.floor(_.window.height * _.web(0.92, 0.88))
  )
  const sheetHeight = autoHeight && measured ? Math.min(measured, calcHeight) : calcHeight
  const contentBg = backgroundColor || _.select(_.colorPlain, _._colorDarkModeLevel1)
  const maskOpacity = WEB ? 1 : IOS ? 0.5 : 0.5625

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    setMeasured(Math.max(1, event.nativeEvent.layout.height - OVERDRAG))
  })

  const finishClose = useStableFn((id: number) => {
    if (current.current !== -id) return
    current.current = 0
    setClosing(false)
    setShow(false)
    setMeasured(0)
    onClose?.()
  })

  const dismiss = useStableFn((id: number, velocity: number) => {
    if (id <= 0 || current.current !== id) return
    current.current = -id
    session.value = -id
    // freezeOnBlur 可能推迟卸载，关闭起点即放行触摸。
    setClosing(true)
    if (disabled) {
      position.value = 0
      finishClose(id)
      return
    }

    const remaining = (1 - position.value) * sheetHeight
    const speed = Math.max(0, velocity)
    position.value = timing(
      1,
      WEB
        ? { duration: 240 }
        : {
            duration: getCloseDuration(remaining, sheetHeight, speed),
            easing: speed > 0 ? Easing.out(Easing.quad) : Easing.in(Easing.quad)
          },
      finished => {
        if (finished) finishClose(id)
      }
    )
  })
  const handleClose = useStableFn(() => dismiss(current.current, 0))

  useLayoutEffect(() => {
    if (!show) {
      handleClose()
      return
    }

    const id = ++sequence.current
    current.current = id
    session.value = id
    setClosing(false)
    setShow(true)
    position.value = disabled ? 0 : WEB ? timing(0, { duration: 240 }) : withSpring(0, SPRING)
  }, [show, disabled, handleClose, position, session])

  useLayoutEffect(() => {
    return () => {
      current.current = 0
      session.value = 0
    }
  }, [session])

  // BackHandler 按注册逆序分发，被覆盖或收起中放行返回键。
  const handleBack = useStableFn(() => {
    if (current.current <= 0 || !navigation?.isFocused()) return false
    handleClose()
    return true
  })
  useBackHandler(handleBack)

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: position.value * sheetHeight }],
    backgroundColor: contentBg
  }))
  const maskStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, 1 - position.value)) * maskOpacity
  }))
  const motion: SheetMotion = { position, session, height: sheetHeight, dismiss }

  return {
    showValue,
    closing,
    calcHeight,
    motion,
    contentStyle,
    maskStyle,
    handleClose,
    handleLayout
  }
}
