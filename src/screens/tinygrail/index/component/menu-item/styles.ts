/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:24:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_SECONDARY, CONTROL, SPACE, cardStyle } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const muted = _.select(...COLOR_SECONDARY)
  const link = { ...flexStyle(), gap: SPACE.inline, minHeight: CONTROL.touch }
  return {
    trade: {
      ...flexStyle({ justify: 'end' }),
      flex: 1,
      minWidth: 0,
      gap: SPACE.inline,
      minHeight: CONTROL.touch
    },
    holding: { ...link, gap: SPACE.micro },
    count: {
      flexShrink: 1,
      paddingHorizontal: SPACE.inline,
      borderRadius: SPACE.inline,
      overflow: 'hidden',
      fontVariant: ['tabular-nums']
    },
    bid: { color: _.colorBid, backgroundColor: _.colorDepthBid },
    asks: { color: _.colorAsk, backgroundColor: _.colorDepthAsk },
    auction: { color: _.select(...COLOR_ACCENT), backgroundColor: _.colorTinygrailActive },
    search: { ...link, minHeight: CONTROL.regular },
    hint: { color: muted },
    discover: {
      ...cardStyle(),
      flexBasis: '46%',
      flexGrow: 1,
      minWidth: 0,
      minHeight: _.window.height < 720 ? 68 : 80,
      justifyContent: 'center',
      paddingHorizontal: _.window.width < 360 ? SPACE.block : SPACE.page
    },
    watermark: {
      position: 'absolute',
      right: -SPACE.row,
      bottom: -SPACE.row,
      color: _.colorTinygrailPrimary,
      opacity: _.select(0.13, 0.18)
    },
    tool: { ...link, flex: 1, minWidth: 0 },
    label: { flexShrink: 1 },
    icon: { color: muted }
  }
})