/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * ICO 倒计时样式
 */
import { flexStyle } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '../../theme'
import { LABEL } from '../ds'

export const memoStyles = _.memoStyles(() => {
  const labelHeight = computedLineHeight(LABEL.size, LABEL.lineHeight)
  return {
    clock: { ...flexStyle(), gap: SPACE.micro, flexShrink: 0 },
    clockIcon: { height: labelHeight, lineHeight: labelHeight, marginTop: 1 },
    secondary: {
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    }
  }
})
