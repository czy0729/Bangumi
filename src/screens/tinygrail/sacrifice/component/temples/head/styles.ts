/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 固定资产页头样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  bar: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    gap: SPACE.row,
    minHeight: CONTROL.chip
  },
  actions: { ...flexStyle(), gap: SPACE.row }
}))
