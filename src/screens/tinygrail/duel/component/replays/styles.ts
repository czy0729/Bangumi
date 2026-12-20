/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 近期回放样式
 */
import { _ } from '@stores'
import { getDuelLinkColor } from '../../ds'

export const memoStyles = _.memoStyles(() => ({
  replays: {
    marginTop: 16,
    paddingTop: 6,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.colorTinygrailBorder
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 44,
    paddingLeft: 12
  },
  accent: { color: getDuelLinkColor() },
  record: { flexDirection: 'row', alignItems: 'center', minHeight: 58, gap: 14 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2 }
}))
