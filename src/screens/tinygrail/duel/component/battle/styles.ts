/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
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
import { duelLayout } from '../../styles'

export const memoStyles = _.memoStyles(() => {
  const section = { ...pageStyles().section, maxWidth: 480 }
  const card = _.select(...COLOR_CARD)
  const accent = _.colorTinygrailPrimary
  const { poster, versus } = duelLayout(true)
  return {
    hud: {
      ...section,
      ...flexStyle({ align: 'start', justify: 'center' }),
      paddingTop: SPACE.row
    },
    side: { flex: 1, minWidth: 0 },
    poster: { ...poster, alignSelf: 'center' },
    dim: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 99,
      backgroundColor: '#101625'
    },
    shade: { position: 'absolute', zIndex: 100, bottom: 0, left: 0, right: 0, height: 48 },
    owner: {
      ...flexStyle(),
      position: 'absolute',
      zIndex: 101,
      bottom: SPACE.row,
      left: SPACE.row,
      right: SPACE.row,
      gap: SPACE.inline
    },
    ownerName: { color: COVER_SHADE_TEXT, flex: 1 },
    name: { marginTop: SPACE.inline },
    bar: { marginTop: SPACE.inline },
    mirror: { transform: [{ scaleX: -1 }] },
    hp: { marginTop: SPACE.inline, fontVariant: ['tabular-nums'] },
    versus,
    vs: { transform: [{ skewX: '-12deg' }] },
    content: { ...section, flexGrow: 1, paddingTop: SPACE.row, paddingBottom: SPACE.block },
    title: { paddingBottom: SPACE.inline },
    center: {
      ...flexStyle({ direction: 'column', justify: 'center', align: 'stretch' }),
      flexGrow: 1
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
    history: {
      ...flexStyle({ justify: 'center' }),
      gap: SPACE.micro,
      minHeight: CONTROL.touch,
      marginTop: SPACE.block
    },
    dock: {
      backgroundColor: card,
      borderTopWidth: _.hairlineWidth,
      borderTopColor: _.select(...COLOR_LINE)
    },
    buttons: {
      ...section,
      ...flexStyle({ align: 'stretch' }),
      paddingVertical: SPACE.row,
      gap: SPACE.row
    },
    previous: { ...flexStyle({ justify: 'center' }), flex: 1, borderRadius: RADIUS.md },
    next: { flex: 2 }
  }
})
