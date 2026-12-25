/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * ICO 参与者名册样式
 */
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  hint: {
    paddingVertical: SPACE.row,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  ps: { marginTop: SPACE.row }
}))
