/*
 * @Author: czy0729
 * @Date: 2025-05-02 19:13:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:52:07
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_CARD, COLOR_LINE, COLOR_SECTION, COLOR_SECONDARY, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  return {
    bar: {
      paddingHorizontal: inset,
      paddingTop: SPACE.block,
      paddingBottom: SPACE.block,
      backgroundColor: _.select(...COLOR_CARD),
      borderTopWidth: _.hairlineWidth,
      borderTopColor: _.select(...COLOR_LINE),
      gap: SPACE.block
    },
    preview: {
      ...flexStyle({ align: 'center' }),
      gap: SPACE.row
    },
    slot: {
      flex: 1,
      minWidth: 0,
      minHeight: 44
    },
    placeholder: {
      ...flexStyle({ justify: 'center' }),
      minHeight: 44,
      paddingHorizontal: SPACE.row,
      gap: SPACE.inline,
      borderRadius: RADIUS.sm,
      backgroundColor: _.select(...COLOR_LINE)
    },
    placeholderLine: {
      ...flexStyle({ align: 'center' }),
      flexDirection: 'row'
    },
    placeholderText: {
      color: _.select(...COLOR_SECONDARY)
    },
    placeholderLink: {
      textDecorationLine: 'underline'
    },
    arrow: {
      flexShrink: 0,
      color: _.select(...COLOR_SECONDARY)
    },
    actionArea: {
      gap: SPACE.inline
    },
    actionRow: {
      ...flexStyle({ justify: 'between' }),
      gap: SPACE.row
    },
    form: {
      flex: 1,
      minWidth: 0
    },
    hintBox: {
      flex: 1,
      minWidth: 0
    },
    hint: {
      color: _.select(...COLOR_SECONDARY)
    },
    hintWarning: {
      color: _.colorAsk
    },
    hintCaution: {
      color: _.select(...COLOR_SECTION.amber)
    },
    hintReady: {
      color: _.colorTinygrailPlain,
      fontVariant: ['tabular-nums']
    }
  }
})
