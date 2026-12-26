/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_SECTION, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    ...flexStyle({ align: 'center' }),
    gap: SPACE.inline
  },
  label: {
    flexShrink: 0,
    color: _.colorTinygrailPlain
  },
  current: {
    minWidth: CONTROL.chip,
    color: _.select(...COLOR_ACCENT),
    textAlign: 'right',
    fontVariant: ['tabular-nums']
  },
  danger: {
    minWidth: CONTROL.chip,
    color: _.colorAsk,
    textAlign: 'right',
    fontVariant: ['tabular-nums']
  },
  muted: {
    minWidth: CONTROL.chip,
    color: _.select(...COLOR_SECONDARY),
    textAlign: 'right',
    fontVariant: ['tabular-nums']
  },
  slider: {
    flex: 1,
    minWidth: 0
  },
  max: {
    minWidth: CONTROL.touch,
    minHeight: CONTROL.touch,
    alignItems: 'flex-start',
    justifyContent: 'center'
  },
  maxContent: {
    alignItems: 'center'
  },
  maxText: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  maxRatio: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  maxRatioWarning: {
    color: _.select(...COLOR_SECTION.amber),
    fontVariant: ['tabular-nums']
  }
}))
