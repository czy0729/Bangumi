/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战战绩与胜率榜样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 600, paddingTop: SPACE.block },
  tab: { paddingHorizontal: SPACE.inline },
  filters: {
    ...flexStyle({ wrap: 'wrap' }),
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.inline,
    gap: SPACE.row,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.colorTinygrailBorder
  },
  filter: {
    minHeight: 46,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2
  },
  rules: { marginLeft: 'auto', height: 46, justifyContent: 'center' },
  content: { paddingBottom: 16, paddingHorizontal: _.wind },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 8,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.colorTinygrailBorder
  },
  mine: {
    marginHorizontal: -_.wind,
    paddingHorizontal: _.wind,
    backgroundColor: _.colorTinygrailActive
  },
  name: { flexShrink: 1 },
  blank: { width: 44, height: 44, borderRadius: 22, backgroundColor: _.colorTinygrailBorder },
  info: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  rate: { alignItems: 'flex-end', maxWidth: '32%', gap: 4 },
  number: { fontVariant: ['tabular-nums'] },
  record: {
    paddingVertical: 16,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.colorTinygrailBorder
  },
  versus: { flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, gap: 6, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  identity: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6 },
  reverse: { flexDirection: 'row-reverse' },
  score: { alignItems: 'center', gap: 4, minWidth: 76 },
  details: { marginTop: 12, lineHeight: 17 },
  summary: {
    flexDirection: 'row',
    marginVertical: 12,
    backgroundColor: _.colorTinygrailBg,
    borderRadius: 14,
    paddingVertical: 14
  },
  metric: { flex: 1, alignItems: 'center', gap: 3 },
  state: { paddingVertical: 64, alignItems: 'center' },
  link: { color: _.colorTinygrailPlain },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: 12
  },
  modal: { backgroundColor: _.colorTinygrailContainer },
  description: { lineHeight: 23, padding: 18 }
}))
