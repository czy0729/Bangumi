/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 选中星芒标记样式
 */
import { _ } from '@stores'
import { COLOR_TAB, FACET } from '../../theme'

export const memoStyles = _.memoStyles(() => ({
  indicator: { width: 9, height: 9 },
  crystal: { color: _.select(...COLOR_TAB) },
  facet: { color: FACET.color, opacity: _.select(...FACET.opacity) }
}))
