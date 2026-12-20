/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战大厅样式
 */
import { _ } from '@stores'
import { DUEL_BUTTON_TEXT } from '../../ds'

export const memoStyles = _.memoStyles(() => ({
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
    paddingHorizontal: _.wind,
    paddingBottom: 20
  },
  stage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: _.window.height < 700 ? 14 : 30
  },
  versus: {
    width: 64,
    height: Math.round(Math.min(144, (_.window.width - 2 * _.wind - 72) / 2) * 1.32),
    alignItems: 'center',
    justifyContent: 'center'
  },
  slash: {
    position: 'absolute',
    width: 3,
    height: 84,
    borderRadius: 2,
    backgroundColor: _.colorWarning,
    opacity: 0.32,
    transform: [{ rotate: '24deg' }]
  },
  vs: { letterSpacing: -1.5, transform: [{ skewX: '-12deg' }] },
  match: {
    marginTop: 24,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    paddingHorizontal: 12
  },
  price: { marginTop: 7, marginBottom: 18, fontVariant: ['tabular-nums'] },
  primary: {
    height: 50,
    borderRadius: 14,
    backgroundColor: _.colorWarning,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryText: { color: DUEL_BUTTON_TEXT, letterSpacing: 1 },
  disabled: { opacity: 0.48 },
  practice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    gap: 8
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44
  },
  dock: {
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorTinygrailBorder,
    backgroundColor: _.colorTinygrailContainer
  },
  nav: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 54 },
  divider: { width: _.hairlineWidth, height: 16, backgroundColor: _.colorTinygrailBorder }
}))
