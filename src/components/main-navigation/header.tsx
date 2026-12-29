/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { StyleSheet, View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { StyleProp, ViewStyle } from 'react-native'

export const HeaderBackground = observer(({ height }: { height: number }) => (
  <View style={stl(memoStyles().header, { height })} pointerEvents='none' />
))

export function categoryStyle(style: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  const { width, marginLeft } = StyleSheet.flatten(style) || {}
  if (typeof width !== 'number' || typeof marginLeft !== 'number') return style
  const line = memoStyles().category
  return [style, line, { marginLeft: marginLeft + (width - line.width) / 2 }]
}
