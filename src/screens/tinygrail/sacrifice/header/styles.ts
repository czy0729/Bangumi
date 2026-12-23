/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:56:23
 *
 * 资产重组页头右侧按钮样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_FIELD, COLOR_LINE, COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

/** 标题右侧为两个头部按钮预留的宽度 */
export const HEADER_TITLE_RIGHT = CONTROL.small + SPACE.row

export const memoStyles = _.memoStyles(() => ({
  withAvatar: {
    ...flexStyle(),
    pointerEvents: 'box-none',
    paddingRight: HEADER_TITLE_RIGHT,
    gap: SPACE.row
  },
  titleText: { flexShrink: 1 },
  idBadge: {
    ...flexStyle({ justify: 'center' }),
    flexShrink: 0,
    marginLeft: -SPACE.inline,
    paddingHorizontal: SPACE.row,
    paddingVertical: SPACE.micro,
    backgroundColor: _.select(...COLOR_FIELD),
    borderWidth: _.hairlineWidth,
    borderColor: _.select(...COLOR_LINE),
    borderRadius: RADIUS.pill,
    overflow: 'hidden'
  },
  idBadgeText: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  right: flexStyle(),
  button: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    minWidth: CONTROL.small,
    minHeight: CONTROL.touch,
    paddingHorizontal: SPACE.inline
  }
}))
