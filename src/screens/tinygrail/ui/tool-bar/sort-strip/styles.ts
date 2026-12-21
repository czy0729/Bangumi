/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 持仓排序条样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, COLOR_WASH, CONTROL, SPACE } from '../../theme'

export const memoStyles = _.memoStyles(() => ({
  strip: { flex: 1, height: CONTROL.touch },
  content: { paddingRight: _._wind },
  touch: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    height: CONTROL.touch,
    minWidth: CONTROL.touch
  },
  item: {
    minHeight: CONTROL.chip,
    paddingHorizontal: SPACE.block,
    gap: SPACE.inline
  },
  selectedChip: { backgroundColor: _.select(...COLOR_WASH) },
  label: { color: _.select(...COLOR_SECONDARY) },
  fadeLeft: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  fadeRight: { position: 'absolute', top: 0, bottom: 0, right: 0 }
}))
