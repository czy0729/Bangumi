/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:54:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:59:00
 */
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import GrailBadge from '../badge'
import { BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function Level({ style, size = BADGE.size, lineHeight = BADGE.lineHeight, st = 0, value }: Props) {
  if (!value && value !== 0) return null

  if (value === 0) {
    return (
      <GrailBadge tone='danger' size={size} lineHeight={lineHeight} style={style}>
        {st === 0 ? 'ST' : `ST${st}`}
      </GrailBadge>
    )
  }

  return (
    <Text
      style={stl(memoStyles().level, style)}
      size={size}
      lineHeight={lineHeight}
      numberOfLines={1}
      bold
    >
      lv{value}
    </Text>
  )
}

export default observer(Level)
