/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 近期回放样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { cardStyle, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  replays: {
    ...cardStyle(),
    marginTop: SPACE.block,
    paddingHorizontal: SPACE.block,
    paddingBottom: SPACE.row
  },
  row: { ...flexStyle({ justify: 'between' }), minHeight: CONTROL.touch },
  link: {
    ...flexStyle({ justify: 'center' }),
    gap: SPACE.micro,
    minHeight: CONTROL.touch,
    paddingLeft: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  record: { ...flexStyle(), minHeight: 58, gap: SPACE.row },
  title: { gap: SPACE.inline }
}))
