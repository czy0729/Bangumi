/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 04:52:00
 *
 * 选择出战圣殿面板样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { COLUMNS } from './ds'

export const memoStyles = _.memoStyles(() => {
  const { width } = _.window
  const content = Math.min(width - 2 * (_.wind - _._wind), 600)
  const gap = SPACE.block
  const card = Math.floor((content - gap * (COLUMNS + 1)) / COLUMNS)
  return {
    sheet: { flex: 1 },
    list: { flex: 1 },
    content: { paddingTop: gap / 2, paddingBottom: SPACE.block },
    tip: { width: '100%', paddingHorizontal: gap, marginBottom: SPACE.row },
    row: {
      ...flexStyle({ align: 'start' }),
      alignSelf: 'center',
      width: card * COLUMNS + gap * (COLUMNS - 1),
      gap,
      marginBottom: gap
    },
    cell: { width: card },
    title: { maxWidth: '100%', gap: SPACE.micro },
    name: { flexShrink: 1 }
  }
})
