/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:00:00
 *
 * 小圣杯竖分隔线
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function VerticalDivider({ style }: Props) {
  const styles = memoStyles()
  return <View style={stl(styles.vertical, style)} pointerEvents='none' />
}

export default observer(VerticalDivider)
