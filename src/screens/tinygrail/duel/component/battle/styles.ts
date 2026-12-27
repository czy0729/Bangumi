/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 对战与回放样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COLOR_CARD,
  COLOR_LINE,
  CONTROL,
  COVER_SHADE_TEXT,
  pageStyles,
  RADIUS,
  SPACE
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  const card = _.select(...COLOR_CARD)
  const accent = _.colorTinygrailPrimary
  const vsWidth = 48
  const available = _.window.width - 2 * SPACE.page - vsWidth
  const width = Math.floor(Math.min(available / 2, _.window.height * 0.16, 144))
  const height = Math.ceil((width * 4) / 3)
  return {
    hud: {
      ...section,
      ...flexStyle({ align: 'start', justify: 'center' }),
      paddingBottom: SPACE.row,
      backgroundColor: card
    },
    side: { width },
    poster: { width, height },
    shade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 48 },
    owner: {
      position: 'absolute',
      bottom: SPACE.row,
      left: SPACE.inline,
      right: SPACE.inline,
      color: COVER_SHADE_TEXT
    },
    name: { marginTop: SPACE.inline },
    bar: { marginTop: SPACE.inline },
    mirror: { transform: [{ scaleX: -1 }] },
    hp: { marginTop: SPACE.inline, fontVariant: ['tabular-nums'] },
    vs: {
      width: vsWidth,
      marginTop: height / 2 - 12,
      transform: [{ skewX: '-12deg' }]
    },
    content: { ...section, flexGrow: 1, paddingBottom: _.bottom },
    title: { paddingTop: SPACE.inline, paddingBottom: SPACE.row },
    center: {
      ...flexStyle({ direction: 'column', justify: 'center', align: 'stretch' }),
      flexGrow: 1,
      paddingBottom: 64
    },
    track: { gap: SPACE.row, marginTop: SPACE.row },
    pip: {
      width: 6,
      height: 6,
      borderRadius: 1,
      transform: [{ rotate: '45deg' }],
      backgroundColor: _.colorTinygrailText,
      opacity: 0.25
    },
    passed: { backgroundColor: accent, opacity: 0.68 },
    current: {
      backgroundColor: accent,
      opacity: 1,
      width: 8,
      height: 8
    },
    lineup: { ...flexStyle({ justify: 'center' }), gap: SPACE.inline, marginVertical: SPACE.wide },
    move: { ...flexStyle({ direction: 'column' }), gap: SPACE.row, width: 48 },
    caption: { lineHeight: 19, marginTop: SPACE.inline },
    history: { ...flexStyle({ justify: 'center' }), gap: SPACE.micro, minHeight: CONTROL.touch },
    dock: {
      backgroundColor: card,
      borderTopWidth: _.hairlineWidth,
      borderTopColor: _.select(...COLOR_LINE)
    },
    buttons: {
      ...section,
      ...flexStyle({ align: 'stretch' }),
      maxWidth: 480,
      paddingVertical: SPACE.block,
      gap: SPACE.row
    },
    previous: { ...flexStyle({ justify: 'center' }), flex: 1, borderRadius: RADIUS.md },
    next: { flex: 2 },
    skip: {
      ...flexStyle({ justify: 'center' }),
      flex: 2,
      minHeight: CONTROL.field,
      borderRadius: RADIUS.md,
      borderColor: _.select(...COLOR_LINE),
      borderWidth: 1
    }
  }
})
