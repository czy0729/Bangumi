/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 01:50:00
 *
 * 提交按钮样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, RADIUS, REFINE_GRADIENT, SEAL_COLOR, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  submit: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.field,
    minWidth: 88,
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.row,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    gap: SPACE.inline,
    backgroundColor: _.isDark ? '#efbc82' : '#f5c16e'
  },
  enamel: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  ink: { color: SEAL_COLOR.ink },
  green: { backgroundColor: _.colorBid },
  greenInk: { color: _.colorTinygrailTradeInk },
  violet: { backgroundColor: _.isDark ? REFINE_GRADIENT.dark[1] : REFINE_GRADIENT.light[1] },
  violetInk: { color: REFINE_GRADIENT.ink },
  trade: {
    ...flexStyle({ justify: 'center' }),
    width: '100%',
    height: CONTROL.field,
    paddingHorizontal: SPACE.row,
    borderRadius: RADIUS.md,
    gap: SPACE.inline
  },
  bid: { backgroundColor: _.colorBid },
  ask: { backgroundColor: _.colorAsk },
  tradeInk: { color: _.colorTinygrailTradeInk }
}))
