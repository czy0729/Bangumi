/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:10:00
 *
 * 凹槽分段切换样式 (normal 沿用资产重组献祭/出售, mini 适配工具栏)
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '../theme'
import { MINI_ITEM_HEIGHT, SELECTED_BG_DARK } from './ds'

export const memoStyles = _.memoStyles(() => ({
  modes: {
    ...flexStyle(),
    padding: SPACE.inline,
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.md
  },
  modesMini: {
    height: CONTROL.chip,
    padding: SPACE.micro,
    borderRadius: RADIUS.sm
  },
  mode: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    flex: 1,
    minHeight: CONTROL.small
  },
  modeMini: {
    minHeight: MINI_ITEM_HEIGHT
  },
  selected: {
    backgroundColor: _.isDark ? SELECTED_BG_DARK : _.colorTinygrailContainer,
    borderRadius: RADIUS.sm
  },
  selectedMini: {
    borderRadius: RADIUS.xs
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  accent: { color: _.select(...COLOR_ACCENT) }
}))
