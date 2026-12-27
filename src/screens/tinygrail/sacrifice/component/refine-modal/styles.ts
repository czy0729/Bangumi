/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 14:31:03
 *
 * 精炼面板、圣殿信息与操作区
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_ACCENT,
  COLOR_CARD,
  COLOR_LINE,
  COLOR_REFINE,
  COLOR_REFINE_WARNING,
  COLOR_SECONDARY,
  COLOR_WASH,
  CONTROL,
  heroStyles,
  RADIUS,
  SPACE
} from '@tinygrail/ui'

export function isWide() {
  const { width, height } = _.window
  return width >= 680 || (width >= 560 && width > height)
}

export const memoStyles = _.memoStyles(() => {
  const { width, height } = _.window
  const wide = isWide()
  const compact = height < 720
  const page = width < 360 ? SPACE.block : SPACE.page
  const section = compact ? SPACE.row : SPACE.block
  const secondary = _.select(...COLOR_SECONDARY)
  const accent = _.select(...COLOR_REFINE)
  const orbitColor = _.select(...COLOR_ACCENT)
  const surface = _.select(...COLOR_WASH)
  const line = _.select(...COLOR_LINE)
  const hero = heroStyles()
  const column = flexStyle({ direction: 'column', justify: 'center' })
  const maxWidth = wide ? 880 : 600
  const portrait = wide
    ? Math.max(44, Math.min(192, Math.floor((height - 280) / 1.32), Math.floor(width * 0.22)))
    : compact
    ? 58
    : 76
  return {
    screen: { flex: 1, backgroundColor: _.select(...COLOR_CARD) },
    fill: { flex: 1 },
    secondary: { color: secondary },
    accent: { color: accent },
    toggle: { ...flexStyle(), minHeight: CONTROL.touch, gap: SPACE.row },
    track: {
      ...flexStyle({ justify: 'start' }),
      width: 30,
      height: 18,
      padding: SPACE.micro,
      backgroundColor: secondary,
      borderRadius: RADIUS.pill
    },
    on: { ...flexStyle({ justify: 'end' }), backgroundColor: accent },
    thumb: {
      width: 14,
      height: 14,
      backgroundColor: _.select(...COLOR_CARD),
      borderRadius: RADIUS.pill
    },
    body: { flex: 1, alignSelf: 'center', width: '100%', maxWidth },
    wide: { ...flexStyle({ align: 'stretch' }) },
    hero: {
      ...flexStyle({ direction: wide ? 'column' : 'row', justify: 'center' }),
      width: wide ? '32%' : undefined,
      marginTop: wide ? section : SPACE.row,
      marginRight: wide ? 0 : page,
      marginBottom: wide ? section : 0,
      marginLeft: page,
      padding: compact ? SPACE.block : page,
      borderRadius: RADIUS.lg,
      overflow: 'hidden',
      gap: compact ? SPACE.row : SPACE.block
    },
    portrait: { width: portrait, height: Math.round(portrait * 1.32) },
    identity: { flex: 1, gap: SPACE.inline },
    identityWide: { ...column, gap: SPACE.inline },
    name: hero.value,
    silver: hero.silver,
    gold: hero.gold,
    level: { ...column, minWidth: 80, gap: SPACE.micro },
    orbit: {
      position: 'absolute',
      width: 110,
      height: 110,
      borderWidth: 1,
      borderColor: `${orbitColor}26`,
      borderRadius: RADIUS.pill
    },
    diamond: {
      position: 'absolute',
      width: 96,
      height: 96,
      borderWidth: 1,
      borderColor: `${orbitColor}1c`,
      transform: [{ rotate: '45deg' }]
    },
    content: { paddingHorizontal: page, paddingTop: section, paddingBottom: SPACE.wide },
    between: { ...flexStyle({ justify: 'between', wrap: 'wrap' }), gap: SPACE.inline },
    center: { ...column, minHeight: CONTROL.touch },
    detail: { ...flexStyle(), paddingVertical: SPACE.row, gap: SPACE.row },
    modes: {
      ...flexStyle({ align: 'stretch' }),
      marginTop: SPACE.block,
      marginBottom: section,
      gap: SPACE.row
    },
    mode: {
      ...column,
      flex: 1,
      paddingVertical: SPACE.row,
      backgroundColor: surface,
      borderWidth: 1,
      borderColor: 'transparent',
      borderRadius: RADIUS.md,
      gap: SPACE.inline
    },
    active: { backgroundColor: `${accent}${_.isDark ? '1f' : '14'}`, borderColor: accent },
    check: {
      position: 'absolute',
      backgroundColor: accent,
      borderColor: accent,
      top: SPACE.inline,
      right: SPACE.inline,
      transform: [{ scale: 0.75 }]
    },
    bar: { marginTop: SPACE.block, marginBottom: SPACE.row },
    oddsRow: {
      ...flexStyle(),
      minHeight: compact ? CONTROL.chip : CONTROL.regular,
      paddingVertical: SPACE.inline,
      gap: width < 360 ? SPACE.inline : SPACE.row
    },
    outcome: { minWidth: 40 },
    shift: { color: secondary, minWidth: 42 },
    preview: { flex: 1, color: secondary, fontVariant: ['tabular-nums'] },
    odds: { marginBottom: SPACE.row },
    state: { flexShrink: 1, color: secondary, textAlign: 'right' },
    delta: { color: secondary, minWidth: 34, fontVariant: ['tabular-nums'] },
    percent: { minWidth: 52, fontVariant: ['tabular-nums'] },
    notice: {
      padding: SPACE.block,
      backgroundColor: surface,
      borderRadius: RADIUS.md,
      gap: SPACE.row
    },
    note: { ...flexStyle({ align: 'start' }), paddingVertical: SPACE.row, gap: SPACE.row },
    noteText: { flex: 1, gap: SPACE.inline },
    warning: { color: _.select(...COLOR_REFINE_WARNING) },
    summary: { justifyContent: 'center' },
    risk: { gap: SPACE.inline },
    footer: {
      paddingHorizontal: page,
      paddingTop: SPACE.block,
      paddingBottom: compact ? SPACE.block : page,
      borderTopWidth: _.hairlineWidth,
      borderColor: line,
      gap: SPACE.block
    },
    actions: { ...flexStyle({ justify: 'center' }), gap: SPACE.row },
    cancel: {
      ...column,
      minWidth: 78,
      minHeight: CONTROL.hero,
      backgroundColor: surface,
      borderRadius: RADIUS.md
    },
    primary: { width: '100%', maxWidth: 480, minHeight: CONTROL.hero },
    disabled: { ...column, backgroundColor: surface, borderRadius: RADIUS.md, padding: SPACE.row },
    message: { ...column, flexGrow: 1, padding: page, gap: page },
    sky: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    settlement: {
      ...column,
      flexGrow: 1,
      paddingHorizontal: page,
      paddingTop: height < 520 ? SPACE.huge : 48,
      paddingBottom: section,
      gap: section
    },
    receipt: { ...column, minHeight: 136, gap: SPACE.row },
    returnAction: { ...column, minHeight: CONTROL.hero, width: '100%' },
    returnButton: {
      ...column,
      borderWidth: 1,
      borderColor: `${secondary}66`,
      borderRadius: RADIUS.md
    },
    section: { marginBottom: section, gap: SPACE.row },
    record: {
      paddingVertical: SPACE.block,
      borderBottomWidth: _.hairlineWidth,
      borderBottomColor: line,
      gap: SPACE.inline
    },
    empty: { paddingVertical: SPACE.wide }
  }
})
