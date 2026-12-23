/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 小圣杯数值徽标
 */
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function Badge({
  tone = 'neutral',
  size = BADGE.size,
  lineHeight = BADGE.lineHeight,
  children,
  style
}: Props) {
  const styles = memoStyles()
  return (
    <Text
      style={stl(styles.badge, styles[tone], style)}
      size={size}
      lineHeight={lineHeight}
      numberOfLines={1}
      bold
    >
      {children}
    </Text>
  )
}

export default observer(Badge)
