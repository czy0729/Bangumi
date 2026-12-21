/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 资产重组页头右侧按钮样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, SPACE } from '@tinygrail/ui'

export const styles = _.create({
  withAvatar: {
    ...flexStyle(),
    pointerEvents: 'box-none',
    paddingRight: CONTROL.touch * 2 + SPACE.row,
    gap: SPACE.row
  },
  titleText: { flexShrink: 1 },
  right: flexStyle(),
  button: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    minWidth: CONTROL.small,
    minHeight: CONTROL.touch,
    paddingHorizontal: SPACE.inline
  }
})
