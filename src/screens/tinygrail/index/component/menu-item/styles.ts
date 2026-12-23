/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:24:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:35:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, CONTROL, SPACE, cardStyle } from '@tinygrail/ui'

const BADGE_OFFSET_TOP = 1

export const memoStyles = _.memoStyles(() => {
  const cell = {
    ...flexStyle({ justify: 'center' }),
    gap: SPACE.inline,
    minHeight: CONTROL.touch
  }
  return {
    trade: cell,
    holding: { ...cell, gap: SPACE.micro },
    count: {
      flexShrink: 1,
      marginTop: BADGE_OFFSET_TOP,
      paddingHorizontal: SPACE.inline,
      borderRadius: SPACE.inline,
      overflow: 'hidden',
      fontVariant: ['tabular-nums']
    },
    bid: { color: _.colorBid, backgroundColor: _.colorDepthBid },
    asks: { color: _.colorAsk, backgroundColor: _.colorDepthAsk },
    auction: { color: _.select(...COLOR_ACCENT), backgroundColor: _.colorTinygrailActive },
    discover: {
      ...cardStyle(),
      flexBasis: '46%',
      flexGrow: 1,
      minWidth: 0,
      minHeight: _.window.height < 720 ? CONTROL.touch : CONTROL.hero,
      justifyContent: 'center',
      paddingHorizontal: SPACE.block
    },
    watermark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: -SPACE.row,
      justifyContent: 'center'
    },
    watermarkIcon: {
      color: _.colorTinygrailPrimary,
      opacity: _.select(0.13, 0.18)
    }
  }
})
