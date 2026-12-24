/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:55:00
 *
 * 番市首富排名变化徽标
 */
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { GrailBadge } from '@tinygrail/ui'
import { rankChange } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Movement({ lastIndex, rank, style }: Props) {
  const styles = memoStyles()
  if (!rank || rank <= 0) return null
  const change = rankChange(lastIndex, rank)
  if (change === null) {
    return (
      <GrailBadge style={stl(styles.badge, styles.fresh, style)} size={10} lineHeight={15}>
        新进
      </GrailBadge>
    )
  }
  if (change === 0) {
    return (
      <GrailBadge style={stl(styles.badge, style)} tone='neutral' size={10} lineHeight={15}>
        持平
      </GrailBadge>
    )
  }

  const up = change > 0
  return (
    <GrailBadge
      style={stl(styles.badge, up ? styles.up : styles.down, style)}
      size={10}
      lineHeight={15}
    >
      {up ? `+${change}` : `${change}`}
    </GrailBadge>
  )
}

export default observer(Movement)
