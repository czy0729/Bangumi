/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯统一操作标签样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_ACCENT,
  COLOR_FIELD,
  COLOR_LINE,
  COLOR_SECONDARY,
  CONTROL,
  ICON,
  RADIUS,
  SPACE
} from '../theme'

export const memoStyles = _.memoStyles(() => ({
  chip: {
    ...flexStyle({ justify: 'center' }),
    minWidth: 0,
    minHeight: CONTROL.chip,
    paddingHorizontal: SPACE.block,
    gap: SPACE.inline,
    backgroundColor: _.select(...COLOR_FIELD),
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE),
    borderRadius: RADIUS.sm
  },
  chipLeading: { paddingLeft: SPACE.row },
  chipTrailing: { paddingRight: SPACE.row },
  icon: {
    width: ICON.sm,
    height: ICON.sm,
    lineHeight: ICON.sm,
    textAlign: 'center'
  },
  active: { borderColor: _.select(...COLOR_ACCENT) },
  activeText: { color: _.select(...COLOR_ACCENT) },
  activeDanger: { borderColor: _.colorAsk },
  activeDangerText: { color: _.colorAsk },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  disabled: { opacity: 0.5 }
}))
