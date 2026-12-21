/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:43:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 道具网格样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  grid: { ...flexStyle({ align: 'start' }) },
  item: { flex: 1, alignItems: 'center', gap: SPACE.inline, paddingVertical: SPACE.inline },
  effect: { ...flexStyle({ align: 'stretch' }), gap: SPACE.block, paddingVertical: SPACE.inline },
  fill: { flex: 1 },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
