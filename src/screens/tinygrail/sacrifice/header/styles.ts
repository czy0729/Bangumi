/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 资产重组页头右侧按钮样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, SPACE } from '@tinygrail/ui'

/** 标题右侧为两个头部按钮预留的宽度 */
export const HEADER_TITLE_RIGHT = CONTROL.small + SPACE.row

export const styles = _.create({
  withAvatar: {
    ...flexStyle(),
    pointerEvents: 'box-none',
    paddingRight: HEADER_TITLE_RIGHT,
    gap: SPACE.row
  },
  titleText: { flexShrink: 1 },
  id: { flexShrink: 0, marginLeft: -SPACE.inline },
  right: flexStyle(),
  button: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    minWidth: CONTROL.small,
    minHeight: CONTROL.touch,
    paddingHorizontal: SPACE.inline
  }
})
