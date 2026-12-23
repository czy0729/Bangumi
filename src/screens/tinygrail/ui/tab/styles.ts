/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 文字导航项样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, SPACE } from '../theme'

const LABEL_SLOT_HEIGHT = 24
const MARK_SLOT_HEIGHT = 13

export const memoStyles = _.memoStyles(() => ({
  section: {
    ...flexStyle({ direction: 'column' }),
    minWidth: 50,
    minHeight: 48,
    paddingHorizontal: SPACE.block,
    paddingBottom: SPACE.block
  },
  labelWrap: { flex: 1, minHeight: LABEL_SLOT_HEIGHT },
  markSlot: { ...flexStyle({ justify: 'center' }), height: MARK_SLOT_HEIGHT },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
