/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 大厅角色封面样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { duelLayout } from '../../styles'

export const memoStyles = _.memoStyles(() => ({
  wrap: { ...flexStyle({ direction: 'column' }), flex: 1, minWidth: 0, gap: SPACE.row },
  poster: duelLayout().poster,
  caption: { maxWidth: '100%', gap: SPACE.inline },
  name: { flexShrink: 1, color: _.colorTinygrailPlain }
}))
