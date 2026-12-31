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
import useTimerBag from '@utils/hooks/useTimerBag'
import { ANDROID, IOS, WEB } from '@constants'
import { LAYOUT_GUARD, OVERDRAG, SPRING } from './ds'
import { getAutoHeight, getCloseDuration, getSheetHeight } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Props, SheetMotion } from './types'

type Measurement = {
  height: number
  session: number
  width: number
}

export function useActionSheet({
  show = false,
  size = 'auto',
  backgroundColor,
  onClose
}: Pick<Props, 'show' | 'size' | 'backgroundColor' | 'onClose'>) {
  const navigation = useContext(NavigationContext)
  const disabled = isAnimationDisabled()
  const [showValue, setShow] = useState(show)
  const [closing, setClosing] = useState(false)
  const [measured, setMeasured] = useState<Measurement | null>(null)
  const sequence = useRef(0)
  const current = useRef(0)
  const timers = useTimerBag()
  const session = useSharedValue(0)
  const position = useSharedValue(disabled || (WEB && show) ? 0 : 1)
  const windowHeight = _.window.height
  const width = _.window.width ?? 0
  const limit = getSheetHeight(size, windowHeight)
  const locked =
    size === 'auto' && measured?.session === current.current && measured.width === width
      ? Math.min(measured.height, limit)
      : 0
  const isAuto = size === 'auto'
  const sheetHeight = isAuto ? locked || limit : limit
  const fitContent = isAuto && !locked
  const contentBg = backgroundColor || _.select(_.colorPlain, _._colorDarkModeLevel1)
  const maskOpacity = WEB ? 1 : IOS ? 0.5 : 0.5625

  // Android 的 Portal 内容可能晚于展开请求挂载，首次布局后再启动动画。
  const laidOut = useRef(false)
  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const raw = event.nativeEvent.layout.height
    const id = current.current
    if (id <= 0 || raw <= 0) return
    if (isAuto) {
      const height = getAutoHeight(raw, limit, WEB ? 0 : OVERDRAG)
      if (height) {
        setMeasured(prev => {
          if (prev?.session === id && prev.width === width && prev.height > 0) return prev
          return { height, session: id, width }
        })
      }
    }
    if (!ANDROID || laidOut.current) return
    timers.cancel('layout')
    laidOut.current = true
    if (!disabled) position.value = withSpring(0, SPRING)
  })

  const finishClose = useStableFn((id: number) => {
    if (current.current !== -id) return
    timers.cancel('layout')
    current.current = 0
    laidOut.current = false
    setClosing(false)
    setShow(false)
    setMeasured(null)
    onClose?.()
  })

  const dismiss = useStableFn((id: number, velocity: number) => {
    if (id <= 0 || current.current !== id) return
    current.current = -id
    session.value = -id
    // freezeOnBlur 可能推迟卸载，关闭起点即放行触摸。
    setClosing(true)
    if (disabled || (ANDROID && !laidOut.current)) {
      position.value = disabled ? 0 : 1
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
    setMeasured(prev => (prev === null ? prev : null))
    setShow(true)
    if (disabled) {
      timers.cancel('layout')
      position.value = 0
    } else if (ANDROID && !laidOut.current) {
      position.value = 1
      timers.after(
        LAYOUT_GUARD,
        () => {
          if (current.current !== id || laidOut.current || disabled) return
          laidOut.current = true
          position.value = withSpring(0, SPRING)
        },
        'layout'
      )
    } else {
      position.value = WEB ? timing(0, { duration: 240 }) : withSpring(0, SPRING)
    }
  }, [disabled, handleClose, position, session, show, timers])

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
    calcHeight: sheetHeight,
    fitContent,
    motion,
    contentStyle,
    maskStyle,
    handleClose,
    handleLayout: isAuto || ANDROID ? handleLayout : undefined
  }
}
