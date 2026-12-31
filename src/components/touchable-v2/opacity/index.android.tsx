/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Android Paper 按压反馈
 */
import { memo, useRef } from 'react'
import { StyleSheet, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import useStableFn from '@utils/hooks/useStableFn'
import { ACTIVE_OPACITY } from '../../touchable/ds'

import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native'
import type { ViewInstance } from '@types'
import type { Props } from '../../touchable/touchable-opacity/types'

type NativeView = ViewInstance & {
  setNativeProps?: (props: { style: ViewStyle }) => void
}

function applyOpacity(view: NativeView | null, style: StyleProp<ViewStyle>, factor: number) {
  const opacity = StyleSheet.flatten(style)?.opacity ?? 1
  if (typeof opacity !== 'number') return
  view?.setNativeProps?.({ style: { opacity: opacity * factor } })
}

function AndroidOpacity({
  useRN,
  activeOpacity = ACTIVE_OPACITY,
  style,
  onPressIn,
  onPressOut,
  onTouchStart,
  onTouchMove,
  children,
  ...other
}: Props) {
  const viewRef = useRef<NativeView>(null)
  const viewStyle = style as StyleProp<ViewStyle>
  const handlePressIn = useStableFn((event: GestureResponderEvent) => {
    applyOpacity(viewRef.current, viewStyle, activeOpacity)
    onPressIn?.(event)
  })
  const handlePressOut = useStableFn((event: GestureResponderEvent) => {
    applyOpacity(viewRef.current, viewStyle, 1)
    onPressOut?.(event)
  })

  if (useRN) {
    return (
      <TouchableOpacity
        {...other}
        style={style}
        activeOpacity={activeOpacity}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {children}
      </TouchableOpacity>
    )
  }

  return (
    <TouchableWithoutFeedback {...other} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <View
        ref={viewRef}
        style={viewStyle}
        collapsable={false}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        {children}
      </View>
    </TouchableWithoutFeedback>
  )
}

export default memo(AndroidOpacity)
