/*
 * @Author: czy0729
 * @Date: 2025-06-14 01:38:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { CONTROL, HEADER_ICON, SPACE } from '@tinygrail/ui'

export const styles = _.create({
  touch: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    paddingHorizontal: HEADER_ICON.paddingHorizontal,
    marginRight: HEADER_ICON.trailingGap
  },
  num: {
    marginLeft: SPACE.inline,
    fontVariant: ['tabular-nums']
  }
})
