/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 成员名册双列网格与成员项样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, CONTROL, SPACE } from '../theme'

/** 成员双列网格容器 */
export const MEMBER_GRID = {
  ...flexStyle({ justify: 'between', wrap: 'wrap', align: 'stretch' }),
  rowGap: SPACE.row
}

export const memoStyles = _.memoStyles(() => ({
  member: {
    ...flexStyle(),
    width: '48%',
    minHeight: CONTROL.touch,
    paddingVertical: SPACE.inline,
    gap: SPACE.row
  },
  detail: { flex: 1, minWidth: 0, gap: SPACE.micro },
  name: { ...flexStyle(), gap: SPACE.inline },
  values: { ...flexStyle({ justify: 'between', align: 'baseline' }), gap: SPACE.inline },
  track: { alignSelf: 'stretch' },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  gold: { color: _.select(...COLOR_ACCENT) },
  number: { fontVariant: ['tabular-nums'] }
}))
