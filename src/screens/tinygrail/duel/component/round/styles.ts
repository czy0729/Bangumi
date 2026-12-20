/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:46
 *
 * 回合出牌与结算样式
 */
import { _ } from '@stores'

export const ACTION_AVATAR_SIZE = _.window.width < 360 ? 26 : 34

export const memoStyles = _.memoStyles(() => ({
  wrap: { paddingTop: 4 },
  section: {
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorTinygrailBorder,
    paddingTop: 16,
    marginTop: 12
  },
  tags: { marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: _.window.height < 700 ? 50 : 60 },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: _.window.width < 360 ? 4 : 8
  },
  reverse: { flexDirection: 'row-reverse' },
  move: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { marginTop: 3 },
  lane: { width: _.window.width < 360 ? 40 : 54, alignItems: 'center', justifyContent: 'center' },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: _.colorTinygrailBg,
    marginTop: 14
  },
  stats: { flex: 1, alignItems: 'center', gap: 3 },
  detail: { marginTop: 4, fontVariant: ['tabular-nums'] },
  divider: { height: 42, width: _.hairlineWidth, backgroundColor: _.colorTinygrailBorder }
}))
