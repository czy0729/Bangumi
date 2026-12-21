/*
 * @Author: czy0729
 * @Date: 2022-11-07 18:45:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-03-05 04:57:40
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  refine: { color: _.isDark ? '#c3deef' : '#7651a0', fontVariant: ['tabular-nums'] },
  rainbow: { color: _.isDark ? '#ffb5d5' : '#a3326b' }
}))
