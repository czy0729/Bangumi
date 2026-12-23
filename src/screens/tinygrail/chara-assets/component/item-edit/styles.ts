/*
 * @Author: czy0729
 * @Date: 2022-11-08 15:53:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  item: {
    paddingLeft: _.wind - _._wind + SPACE.row,
    paddingRight: SPACE.inline
  },
  edit: {
    paddingLeft: 0
  },
  check: {
    marginRight: SPACE.block
  }
}))
