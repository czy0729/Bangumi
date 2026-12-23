/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:05:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const muted = _.select(...COLOR_SECONDARY)
  return {
    btn: { width: CONTROL.regular, height: CONTROL.touch },
    auth: {
      width: 52,
      height: CONTROL.small,
      backgroundColor: _.select(_.colorTinygrailBg, _.colorTinygrailBorder),
      borderRadius: RADIUS.sm
    },
    text: { color: _.colorTinygrailPlain, ..._.fontSize13 },
    tool: { ...flexStyle(), flex: 1, minWidth: 0, gap: SPACE.inline, minHeight: CONTROL.touch },
    label: { flexShrink: 1 },
    icon: { color: muted }
  }
})