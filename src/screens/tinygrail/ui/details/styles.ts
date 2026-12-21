/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:48:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 可展开次要信息区样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, COLOR_SECONDARY, CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  details: { ...flexStyle({ justify: 'center' }), minHeight: CONTROL.small, gap: SPACE.inline },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  rule: {
    height: _.hairlineWidth,
    marginVertical: SPACE.block,
    backgroundColor: _.select(...COLOR_LINE)
  }
}))
