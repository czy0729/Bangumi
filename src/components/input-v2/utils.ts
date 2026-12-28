/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 *
 * 输入框容器与文字排版
 */
import { StyleSheet } from 'react-native'
import { WEB } from '@constants'
import { CLEAR_SIZE } from '../input/ds'
import { MIN_HEIGHT, MULTILINE_PADDING_VERTICAL, PADDING_HORIZONTAL } from './ds'

import type { TextStyle, ViewStyle } from 'react-native'
import type { LayoutOptions, LayoutStyle } from './types'

export function getInputLayout({
  style,
  inputStyle,
  multiline,
  numberOfLines = 1,
  fontSize,
  lineHeightRatio,
  customClear
}: LayoutOptions) {
  const outer: TextStyle = StyleSheet.flatten(style) || {}
  const inner: TextStyle = StyleSheet.flatten(inputStyle) || {}
  const container: LayoutStyle<ViewStyle> = {}
  const text: LayoutStyle<TextStyle> = {
    fontSize,
    includeFontPadding: false,
    textAlignVertical: multiline ? 'top' : 'center'
  }

  // 旧调用在 style 中传文字样式，也会在 inputStyle 中传尺寸和边框。
  for (const [key, value] of Object.entries({ ...outer, ...inner })) {
    if (value == null) continue
    const target =
      /^(font|text|color$|lineHeight$|letterSpacing$|includeFontPadding$|writingDirection$|verticalAlign$)/.test(
        key
      )
        ? text
        : container
    Reflect.set(target, key, value)
  }

  const naturalHeight = (WEB ? Math.ceil : Math.floor)(text.fontSize * lineHeightRatio)
  const autoHeight = container.height == null || container.height === 'auto'
  // style 常包含 _.fontSizeXX 自带的行高，inputStyle 单独改字号时按新字号重算。
  if (multiline) {
    text.lineHeight =
      inner.lineHeight ?? (inner.fontSize == null ? outer.lineHeight : undefined) ?? naturalHeight
    if (autoHeight) text.height = text.lineHeight * Math.max(1, numberOfLines)
  } else {
    if (inner.lineHeight == null) delete text.lineHeight
    if (autoHeight) {
      text.minHeight = Math.max(naturalHeight, text.lineHeight ?? 0)
      if (container.paddingVertical == null && container.padding == null) {
        container.minHeight ??= MIN_HEIGHT
      }
    }
  }

  container.paddingHorizontal ??= container.padding ?? PADDING_HORIZONTAL
  container.paddingVertical ??= container.padding ?? (multiline ? MULTILINE_PADDING_VERTICAL : 0)
  if (customClear) {
    const right = container.paddingRight ?? container.paddingHorizontal
    container.paddingRight = Math.max(CLEAR_SIZE, typeof right === 'number' ? right : 0)
    if (text.textAlign === 'center') container.paddingLeft = container.paddingRight
  }

  const top = container.paddingTop ?? container.paddingVertical
  const clearTop =
    (typeof top === 'number' ? top : 0) + ((text.lineHeight ?? naturalHeight) - CLEAR_SIZE) / 2
  return { container, text, clearTop }
}
