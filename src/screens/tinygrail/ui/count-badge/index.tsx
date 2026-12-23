/*
 * @Author: czy0729
 * @Date: 2026-12-23 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 计数徽标
 */
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { COUNT_BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function CountBadge({ tone, count, style }: Props) {
  const styles = memoStyles()
  return (
    <Text
      style={stl(styles.badge, styles[tone], style)}
      size={COUNT_BADGE.size}
      lineHeight={COUNT_BADGE.lineHeight}
      numberOfLines={1}
      bold
    >
      {count}
    </Text>
  )
}

export default observer(CountBadge)
