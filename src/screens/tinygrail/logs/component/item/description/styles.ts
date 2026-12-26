/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:00:00
 *
 * 资金日志描述样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_WASH, RADIUS, SPACE } from '@tinygrail/ui'
import { CHIP } from './ds'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    ...flexStyle({ wrap: 'wrap' }),
    flex: 1,
    minWidth: 0,
    columnGap: SPACE.inline,
    rowGap: SPACE.inline
  },
  chip: {
    ...flexStyle(),
    gap: CHIP.gap,
    maxWidth: '100%',
    paddingLeft: CHIP.paddingLeft,
    paddingRight: CHIP.paddingRight,
    paddingVertical: CHIP.paddingVertical,
    borderRadius: RADIUS.pill,
    backgroundColor: _.select(...COLOR_WASH)
  },
  chipNoAvatar: {
    paddingLeft: CHIP.paddingRight
  },
  chipName: {
    flexShrink: 1,
    maxWidth: CHIP.nameMaxWidth
  },
  chipId: {
    flexShrink: 0,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  }
}))
