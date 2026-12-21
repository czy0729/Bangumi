/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:47:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 竞拍公示卡片样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_LINE, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  content: { paddingTop: SPACE.block, paddingBottom: SPACE.wide },
  item: { padding: SPACE.block, marginTop: SPACE.row, gap: SPACE.inline },
  row: { ...flexStyle(), gap: SPACE.block },
  price: {
    ...flexStyle({ direction: 'column', justify: 'center', align: 'end' }),
    minHeight: CONTROL.touch
  },
  progress: {
    height: 3,
    backgroundColor: _.select(...COLOR_LINE),
    borderRadius: 2,
    overflow: 'hidden'
  },
  progressBar: { height: 3, backgroundColor: _.colorBid, borderRadius: 2 },
  badge: { ...flexStyle({ wrap: 'wrap', align: 'stretch' }), gap: SPACE.row },
  column: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: _.window.width < 360 ? SPACE.block : SPACE.page
  },
  fill: { flex: 1 },
  accent: { color: _.select(...COLOR_ACCENT) },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
