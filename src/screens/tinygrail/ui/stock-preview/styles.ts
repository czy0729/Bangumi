/*
 * @Author: czy0729
 * @Date: 2022-11-07 18:35:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:34:08
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { quoteStyles } from '../quote'
import { BADGE, CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  container: {
    paddingVertical: 17,
    paddingHorizontal: _.r(_.sm)
  },
  inlineQuote: {
    ...flexStyle({ justify: 'end' }),
    maxWidth: '46%',
    minHeight: CONTROL.chip,
    marginVertical: -SPACE.inline,
    gap: SPACE.inline
  },
  price: { flexShrink: 1, minWidth: 0 },
  priceText: {
    paddingHorizontal: BADGE.paddingHorizontal,
    fontVariant: ['tabular-nums'],
    borderRadius: BADGE.borderRadius,
    overflow: 'hidden'
  },
  depth: { position: 'absolute', right: 0, bottom: 0, width: 54 },
  badge: {
    minWidth: 54,
    maxWidth: '60%',
    paddingHorizontal: BADGE.paddingHorizontal,
    fontVariant: ['tabular-nums'],
    borderRadius: BADGE.borderRadius,
    overflow: 'hidden'
  },
  fluctuation: {
    minWidth: _.r(56),
    paddingHorizontal: _.xs,
    paddingBottom: 0.5,
    borderRadius: 2,
    overflow: 'hidden'
  },
  ...quoteStyles(),
  floor: {
    width: _.r(64)
  },
  floorShowDetail: {
    width: _.r(24)
  },
  bids: {
    height: 2,
    backgroundColor: _.colorBid,
    borderRadius: 2,
    overflow: 'hidden'
  },
  asks: {
    height: 2,
    backgroundColor: _.colorAsk,
    borderRadius: 2,
    overflow: 'hidden'
  },
  ico: {
    height: '100%',
    maxHeight: 68,
    paddingRight: _._wind,
    marginTop: 24
  },
  icoBar: {
    width: _.r(96),
    height: 16,
    backgroundColor: _.select(_.colorTinygrailBg, _.colorTinygrailBorder),
    borderRadius: 8,
    overflow: 'hidden'
  },
  icoProcess: {
    height: 16,
    borderRadius: 8,
    overflow: 'hidden'
  },
  iconText: {
    position: 'absolute',
    zIndex: 1,
    left: 0,
    right: _.sm,
    opacity: _.select(0.88, 1)
  },
  bottom: {
    marginTop: 4
  }
}))
