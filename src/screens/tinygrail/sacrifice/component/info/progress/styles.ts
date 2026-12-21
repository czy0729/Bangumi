/*
 * @Author: czy0729
 * @Date: 2025-05-31 21:57:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 角色升级进度
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_LINE, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  row: { ...flexStyle(), gap: SPACE.block, marginTop: SPACE.row },
  caption: {
    color: _.isDark ? _.colorTinygrailText : '#596575',
    fontVariant: ['tabular-nums']
  },
  progress: {
    flex: 1,
    height: 4,
    backgroundColor: _.select(...COLOR_LINE),
    borderRadius: 2,
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    backgroundColor: _.select(...COLOR_ACCENT),
    borderRadius: 2
  }
}))
