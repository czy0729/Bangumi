/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 人物名册条目样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_SECONDARY, COLOR_TAB, RADIUS, SPACE } from '@tinygrail/ui'
import { AVATAR_SIZE, NARROW_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  const inset = narrow ? SPACE.block : SPACE.page
  const muted = _.select(...COLOR_SECONDARY)
  const gold = _.select(...COLOR_ACCENT)
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  const badge = {
    flexShrink: 1,
    paddingHorizontal: SPACE.inline,
    ...numbers,
    borderRadius: SPACE.inline,
    overflow: 'hidden' as const
  }
  const outline = {
    position: 'absolute' as const,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    borderColor: _.select('#aabbd1', '#92abc9'),
    borderRadius: SPACE.inline
  }
  const goldOutline = { ...outline, borderColor: _.select('#e7b960', '#e5bd7b') }
  const rankOutline = { ...outline, right: SPACE.inline, borderRadius: 5 }
  return {
    row: {
      ...flexStyle({ align: 'start' }),
      gap: narrow ? SPACE.row : SPACE.block,
      paddingHorizontal: inset,
      paddingVertical: SPACE.row,
      backgroundColor: _.colorTinygrailContainer
    },
    selected: { backgroundColor: _.select('#fff4f7', '#2b263d') },
    artwork: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: RADIUS.sm },
    bookmark: { position: 'absolute', top: -1, left: SPACE.inline },
    check: {
      ...flexStyle({ justify: 'center' }),
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: 22,
      height: 22,
      backgroundColor: _.colorTinygrailContainer,
      borderWidth: 2,
      borderColor: _.colorTinygrailContainer,
      borderRadius: RADIUS.pill
    },
    checked: { backgroundColor: _.select(...COLOR_TAB) },
    body: { flex: 1, minWidth: 0 },
    line: { ...flexStyle(), minHeight: AVATAR_SIZE / 2 },
    title: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    name: { flexShrink: 1, minWidth: 0 },
    outline,
    goldOutline,
    rankOutline,
    goldRankOutline: { ...rankOutline, borderColor: goldOutline.borderColor },
    levelOutline: { ...outline, borderColor: _.select('#e5a0b0', '#edb4a6') },
    rankGold: {
      color: _.select('#794617', '#ffdb9d'),
      backgroundColor: _.select('#ffebc4', '#ffce8026')
    },
    shareOutline: { ...outline, borderColor: _.select('#87c9a8', '#84c7a8') },
    level: { marginLeft: SPACE.inline },
    stOutline: { ...outline, right: 3, borderColor: 'rgba(255,255,255,0.58)', borderRadius: 2 },
    crown: { ...badge, flexShrink: 0, marginLeft: SPACE.inline, color: gold },
    sortValue: { ...badge, flexShrink: 0 },
    quantity: { flexShrink: 1, minWidth: 0 },
    menu: {
      ...flexStyle({ justify: 'center' }),
      height: AVATAR_SIZE / 2,
      marginRight: -SPACE.block,
      paddingTop: SPACE.inline,
      transform: [{ translateX: SPACE.micro }]
    },
    holdings: { ...flexStyle(), flex: 1, minWidth: 0, gap: SPACE.inline },
    shares: {
      ...badge,
      color: _.select('#126346', '#91e5bc'),
      backgroundColor: _.select('#dff5e9', '#1b403a')
    },
    emptyShares: { ...badge, color: muted },
    starMetric: { color: gold, backgroundColor: _.select('#fff3d9', '#ffce8026') },
    neutralMetric: { color: muted, backgroundColor: _.select('#f0f4fa', '#bdd4fa14') },
    assets: {
      ...badge,
      color: _.select('#455d86', '#bdd4fa'),
      backgroundColor: _.select('#edf3fd', '#253751')
    },
    metric: { flexShrink: 1, ...numbers, color: muted },
    status: { marginRight: -SPACE.row },
    secondary: { ...numbers, color: muted },
    details: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.micro,
      paddingTop: SPACE.inline
    }
  }
})
