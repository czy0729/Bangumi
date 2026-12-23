/*
 * @Author: czy0729
 * @Date: 2025-05-31 21:57:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 角色升级进度
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, COLOR_SECONDARY, COLOR_UPGRADE, FACET, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  row: { ...flexStyle(), gap: SPACE.block, marginTop: SPACE.row },
  caption: {
    color: _.isDark ? _.colorTinygrailText : COLOR_SECONDARY[0],
    fontVariant: ['tabular-nums']
  },
  progress: { flex: 1, height: 4, flexDirection: 'row' },
  slot: { flex: 1, backgroundColor: _.select(...COLOR_LINE) },
  fill: { position: 'absolute', left: 0, top: 0, minWidth: 4, flexDirection: 'row' },
  body: {
    flex: 1,
    height: 4,
    overflow: 'hidden',
    backgroundColor: _.select(...COLOR_UPGRADE.body)
  },
  tip: { color: _.select(...COLOR_UPGRADE.tip) },
  diamond: { color: _.select(...COLOR_UPGRADE.diamond), opacity: COLOR_UPGRADE.opacity },
  glass: { position: 'absolute', left: 0, top: 0 },
  facet: { color: FACET.color, opacity: _.select(...FACET.opacity) }
}))
