/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 树图盘口渐变与文字配色
 */
import { _ } from '@stores'
import {
  COLOR_ACCENT,
  COLOR_BADGE,
  COLOR_CARD,
  COLOR_LINE,
  COLOR_SECONDARY,
  COLOR_SECTION,
  COLOR_WASH,
  RADIUS,
  SPACE
} from '../theme'

export const memoStyles = _.memoStyles(() => ({
  chart: {
    flex: 1,
    marginHorizontal: -SPACE.micro,
    overflow: 'hidden'
  },
  tile: {
    position: 'absolute',
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: _.select(...COLOR_CARD)
  },
  content: {
    justifyContent: 'center',
    paddingHorizontal: SPACE.micro,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: _.select(...COLOR_CARD)
  },
  portrait: { marginBottom: SPACE.inline },
  depth: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0
  },
  cut: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderLeftColor: _.select(...COLOR_CARD),
    borderBottomColor: 'transparent'
  },
  rank: {
    position: 'absolute',
    top: SPACE.inline,
    left: SPACE.inline,
    width: SPACE.page,
    height: SPACE.page,
    borderRadius: RADIUS.xs,
    borderWidth: SPACE.micro,
    justifyContent: 'center'
  },
  name: { color: _.colorTinygrailPlain },
  hint: {
    position: 'absolute',
    top: 0,
    zIndex: 2,
    alignSelf: 'center',
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.row,
    backgroundColor: _.select(...COLOR_WASH),
    borderColor: _.select(...COLOR_LINE),
    borderWidth: 1,
    borderRadius: RADIUS.md
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))

export function tileGradient(tint: 'amber' | 'jade' | 'muted') {
  const [light, dark] = tint === 'muted' ? COLOR_SECONDARY : COLOR_SECTION[tint]
  const color = _.select(light, dark)
  return {
    colors: [`${color}${_.isDark ? '52' : '3d'}`, `${color}${_.isDark ? '1a' : '12'}`],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    hue: false
  } as const
}

export function tileColors() {
  return {
    amount: _.select(...COLOR_SECONDARY),
    up: _.colorBid,
    down: _.colorAsk,
    amber: _.select(...COLOR_ACCENT),
    jade: _.select(...COLOR_BADGE.share.color),
    muted: _.select(...COLOR_SECONDARY)
  }
}
