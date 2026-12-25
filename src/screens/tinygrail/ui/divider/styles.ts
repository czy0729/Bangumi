/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 行内双值分隔条样式
 */
import { _ } from '@stores'
import { COLOR_LINE } from '../theme'
import { INLINE_DIVIDER, VERTICAL_DIVIDER } from './ds'

export const memoStyles = _.memoStyles(() => ({
  divider: {
    ...INLINE_DIVIDER,
    flexShrink: 0,
    backgroundColor: _.select(...COLOR_LINE)
  },
  vertical: {
    ...VERTICAL_DIVIDER,
    flexShrink: 0,
    backgroundColor: _.select(...COLOR_LINE)
  }
}))
