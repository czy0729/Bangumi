/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { StyleSheet } from 'react-native'

import type { ViewStyle } from 'react-native'
import type { EdgeInsets } from '@utils/thirdParty/safe-area'
import type { Props } from './types'

export function getInsetPadding(insets: EdgeInsets, edges: Props['edges'], style: Props['style']) {
  const flat = StyleSheet.flatten(style) || {}
  const vertical = flat.paddingVertical ?? flat.padding
  const horizontal = flat.paddingHorizontal ?? flat.padding
  const result: ViewStyle = {}

  if (insets.top && (!edges || edges.includes('top'))) {
    result.paddingTop = insets.top + (Number(flat.paddingTop ?? vertical) || 0)
  }
  if (insets.bottom && (!edges || edges.includes('bottom'))) {
    result.paddingBottom = insets.bottom + (Number(flat.paddingBottom ?? vertical) || 0)
  }
  if (insets.left && (!edges || edges.includes('left'))) {
    result.paddingLeft = insets.left + (Number(flat.paddingLeft ?? horizontal) || 0)
  }
  if (insets.right && (!edges || edges.includes('right'))) {
    result.paddingRight = insets.right + (Number(flat.paddingRight ?? horizontal) || 0)
  }

  return result
}
