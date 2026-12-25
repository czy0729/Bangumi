/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 小圣杯行内双值分隔条
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function InlineDivider({ style }: Props) {
  const styles = memoStyles()
  return <View style={stl(styles.divider, style)} pointerEvents='none' />
}

export default observer(InlineDivider)
