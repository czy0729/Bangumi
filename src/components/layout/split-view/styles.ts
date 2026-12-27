/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import { _ } from '@stores'
import { SPLIT_DIVIDER_WIDTH } from '../ds'

export const memoStyles = _.memoStyles(() => ({
  root: {
    flex: 1
  },
  row: {
    flex: 1,
    flexDirection: 'row'
  },
  fill: {
    flex: 1
  },
  divider: {
    width: SPLIT_DIVIDER_WIDTH,
    backgroundColor: _.colorBorder
  }
}))
