/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * ICO 详情头部样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_CARD, COLOR_LINE, COLOR_SECONDARY, pageStyles, RADIUS, SPACE } from '@tinygrail/ui'
import { HERO_PREVIEW, HERO_TEXT } from './ds'

export const memoStyles = _.memoStyles(() => {
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  return {
    section: { ...pageStyles().section, paddingBottom: SPACE.block },
    coverRow: { ...flexStyle({ justify: 'center' }) },
    cover: { borderRadius: RADIUS.md, overflow: 'hidden' },
    coverFallback: { color: _.select(...COLOR_SECONDARY) },
    titleTouch: { alignSelf: 'center', maxWidth: '100%', marginTop: SPACE.block },
    titleLine: { ...flexStyle({ justify: 'center', align: 'center' }), gap: SPACE.inline },
    name: { flexShrink: 1, minWidth: 0, color: _.colorTinygrailPlain, textAlign: 'center' },
    titleBadge: { marginRight: SPACE.inline },
    secondary: { color: _.select(...COLOR_SECONDARY) },
    badgeRow: {
      ...flexStyle({ justify: 'center', align: 'center', wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.inline,
      marginTop: SPACE.block
    },
    badge: { flexShrink: 0, paddingHorizontal: SPACE.row },
    badgeNeutral: { backgroundColor: _.select(...COLOR_CARD) },
    subjectSlot: {
      ...flexStyle({ justify: 'center', align: 'center' }),
      height: HERO_TEXT.caption.lineHeight,
      marginTop: SPACE.micro
    },
    subjectLink: { flexShrink: 1, maxWidth: '100%' },
    clockRow: {
      ...flexStyle({ justify: 'center', align: 'center' }),
      gap: SPACE.inline,
      height: HERO_TEXT.value.lineHeight,
      marginTop: SPACE.row
    },
    countdown: { ...numbers, color: _.colorTinygrailPlain },
    ended: { ...numbers, color: _.select(...COLOR_SECONDARY) },
    previewRow: {
      ...flexStyle({ align: 'center' }),
      gap: SPACE.row,
      marginTop: SPACE.block
    },
    barTrack: { flex: 1, minWidth: 0 },
    stepBtn: {
      width: HERO_PREVIEW.button,
      height: HERO_PREVIEW.button,
      borderRadius: RADIUS.pill,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: _.select(...COLOR_LINE),
      backgroundColor: _.select(...COLOR_CARD)
    },
    stepBtnDisabled: { opacity: 0.36 },
    barMeta: {
      ...flexStyle({ justify: 'center', align: 'center', wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.inline,
      minHeight: HERO_TEXT.caption.lineHeight
    },
    metaGroup: { ...flexStyle({ align: 'center' }), gap: SPACE.inline },
    percent: { ...numbers, color: _.colorTinygrailPlain },
    barMetaText: { ...numbers, color: _.select(...COLOR_SECONDARY) },
    resetText: { ...numbers, color: _.select(...COLOR_SECONDARY) }
  }
})
