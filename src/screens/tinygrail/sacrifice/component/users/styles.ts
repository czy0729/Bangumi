/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:09:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 董事会成员列表样式
 */
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  hint: {
    marginTop: SPACE.row,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  }
}))
