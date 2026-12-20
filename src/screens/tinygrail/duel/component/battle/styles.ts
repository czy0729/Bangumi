/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战与回放样式
 */
import { _ } from '@stores'
import { DUEL_BUTTON_TEXT } from '../../ds'

export const memoStyles = _.memoStyles(() => ({
  hud: {
    flexDirection: 'row',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 560,
    paddingHorizontal: _.wind,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.colorTinygrailBorder
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44 },
  reverse: { flexDirection: 'row-reverse' },
  bar: { marginTop: 10 },
  mirror: { transform: [{ scaleX: -1 }] },
  hp: { marginTop: 5, fontVariant: ['tabular-nums'] },
  vs: { marginHorizontal: 9, marginTop: 12, transform: [{ skewX: '-12deg' }] },
  content: {
    flexGrow: 1,
    paddingHorizontal: _.wind,
    paddingBottom: 16,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center'
  },
  title: { paddingTop: 22, paddingBottom: 14 },
  center: { flexGrow: 1, justifyContent: 'center', paddingBottom: 64 },
  lineup: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: 24
  },
  move: { alignItems: 'center', gap: 8, width: 50 },
  caption: { lineHeight: 19, marginTop: 5 },
  history: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    height: 48
  },
  dock: {
    backgroundColor: _.colorTinygrailContainer,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorTinygrailBorder
  },
  buttons: {
    flexDirection: 'row',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    paddingVertical: 12,
    paddingHorizontal: _.wind,
    gap: 12
  },
  previous: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  next: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: _.colorWarning
  },
  disabled: { opacity: 0.55 },
  nextText: { color: DUEL_BUTTON_TEXT }
}))
