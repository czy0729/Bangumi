/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 16:00:00
 *
 * 番市首富排名变化徽标
 */
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { GrailBadge } from '@tinygrail/ui'
import { rankChange } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Movement({ base, rank, style }: Props) {
  const styles = memoStyles()
  const change = rankChange(base, rank)
  if (change === null) return null
  if (change === 0) {
    return (
      <GrailBadge style={stl(styles.badge, style)} tone='neutral'>
        持平
      </GrailBadge>
    )
  }

  const up = change > 0
  return (
    <GrailBadge style={stl(styles.badge, up ? styles.up : styles.down, style)}>
      {up ? `+${change}` : `${change}`}
    </GrailBadge>
  )
}

export default observer(Movement)
