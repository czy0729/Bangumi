/*
 * @Author: czy0729
 * @Date: 2019-11-17 12:06:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 固定资产容器样式
 */
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  empty: { paddingVertical: SPACE.row },
  hint: {
    marginTop: SPACE.row,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  }
}))
