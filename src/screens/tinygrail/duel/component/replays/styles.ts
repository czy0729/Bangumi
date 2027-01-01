/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 近期回放样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { cardStyle, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  replays: { ...cardStyle(), paddingHorizontal: SPACE.block },
  row: { ...flexStyle({ justify: 'between' }), minHeight: CONTROL.touch },
  link: {
    ...flexStyle({ justify: 'center' }),
    gap: SPACE.inline,
    minHeight: CONTROL.touch,
    paddingLeft: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  record: { ...flexStyle(), marginBottom: SPACE.block, gap: SPACE.row },
  info: { flex: 1, gap: SPACE.row },
  title: { gap: SPACE.row }
}))
