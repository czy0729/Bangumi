/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 精炼面板、圣殿信息与操作区
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_LINE, COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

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
  const accent = _.select(...COLOR_ACCENT)
  const surface = _.isDark ? '#1e2c43' : _.colorTinygrailBg
  const line = _.select(...COLOR_LINE)
  const maxWidth = wide ? 880 : 560
  const portrait = wide
    ? Math.max(44, Math.min(192, Math.floor((height - 258) / 1.32), Math.floor(width * 0.22)))
    : compact
    ? 58
    : 76
  return {
    screen: { flex: 1, backgroundColor: _.colorTinygrailContainer },
    fill: { flex: 1 },
    secondary: { color: secondary },
    accent: { color: accent },
    toggle: { ...flexStyle(), minHeight: CONTROL.touch, gap: SPACE.row },
    track: {
      width: 30,
      height: 18,
      padding: SPACE.micro,
      backgroundColor: secondary,
      borderRadius: RADIUS.pill
    },
    on: { alignItems: 'flex-end', backgroundColor: _.colorWarning },
    thumb: {
      width: 12,
      height: 12,
      backgroundColor: _.colorTinygrailContainer,
      borderRadius: RADIUS.xs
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
      gap: compact ? SPACE.block : page
    },
    portrait: {
      justifyContent: 'center',
      alignItems: 'center',
      width: portrait,
      height: Math.round(portrait * 1.32),
      backgroundColor: '#36435a',
      borderRadius: RADIUS.md,
      overflow: 'hidden'
    },
    identity: { flex: 1, gap: SPACE.row },
    identityWide: { alignItems: 'center', gap: SPACE.row },
    white: { color: '#ffffff' },
    silver: { color: '#cad5e4' },
    gold: { color: '#ffd6ae', fontVariant: ['tabular-nums'] },
    level: { justifyContent: 'center', alignItems: 'center', minWidth: 80, gap: SPACE.inline },
    orbit: {
      position: 'absolute',
      width: 110,
      height: 110,
      borderWidth: 1,
      borderColor: '#ffce8026',
      borderRadius: RADIUS.pill
    },
    diamond: {
      position: 'absolute',
      width: 96,
      height: 96,
      borderWidth: 1,
      borderColor: '#ffce801c',
      transform: [{ rotate: '45deg' }]
    },
    content: { paddingHorizontal: page, paddingTop: section, paddingBottom: SPACE.wide },
    between: { ...flexStyle({ justify: 'between', wrap: 'wrap' }), gap: SPACE.inline },
    center: { ...flexStyle({ direction: 'column', justify: 'center' }), minHeight: CONTROL.touch },
    detail: { ...flexStyle(), paddingVertical: SPACE.row, gap: SPACE.row },
    dot: { width: 8, height: 8, borderRadius: RADIUS.pill },
    modes: { ...flexStyle(), marginTop: SPACE.block, marginBottom: section, gap: SPACE.row },
    mode: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      flex: 1,
      minHeight: compact ? 62 : 74,
      paddingVertical: SPACE.row,
      backgroundColor: surface,
      borderWidth: 1,
      borderColor: 'transparent',
      borderRadius: RADIUS.md,
      gap: SPACE.inline
    },
    active: { backgroundColor: _.colorTinygrailActive, borderColor: _.colorWarning },
    check: {
      position: 'absolute',
      top: SPACE.inline,
      right: SPACE.inline,
      justifyContent: 'center',
      alignItems: 'center',
      width: 14,
      height: 14,
      backgroundColor: _.colorWarning,
      borderRadius: RADIUS.pill
    },
    bar: {
      ...flexStyle(),
      height: 10,
      marginTop: SPACE.block,
      marginBottom: SPACE.row,
      borderRadius: RADIUS.pill,
      overflow: 'hidden',
      gap: SPACE.micro
    },
    oddsRow: {
      ...flexStyle(),
      minHeight: compact ? CONTROL.chip : CONTROL.regular,
      paddingVertical: SPACE.inline,
      gap: SPACE.row
    },
    outcome: { minWidth: 40 },
    shift: { color: secondary, minWidth: 42 },
    preview: { flex: 1, color: secondary, fontVariant: ['tabular-nums'] },
    odds: { marginBottom: SPACE.row },
    state: { flexShrink: 1, color: secondary, textAlign: 'right' },
    delta: { color: secondary, minWidth: 34, fontVariant: ['tabular-nums'] },
    percent: { minWidth: 52, fontVariant: ['tabular-nums'] },
    notice: { padding: SPACE.block, backgroundColor: surface, borderRadius: RADIUS.md, gap: SPACE.row },
    note: { ...flexStyle({ align: 'start' }), paddingVertical: SPACE.row, gap: SPACE.row },
    noteText: { flex: 1, gap: SPACE.inline },
    warning: { color: _.isDark ? '#ffacb6' : '#a12e40' },
    review: {
      marginBottom: section,
      padding: page,
      backgroundColor: surface,
      borderRadius: RADIUS.lg,
      gap: SPACE.block
    },
    divider: { height: _.hairlineWidth, backgroundColor: line },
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
      ...flexStyle({ direction: 'column', justify: 'center' }),
      minWidth: 78,
      backgroundColor: surface,
      borderRadius: RADIUS.md
    },
    primary: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      width: '100%',
      maxWidth: 480,
      minHeight: CONTROL.hero,
      padding: SPACE.row,
      backgroundColor: _.colorWarning,
      borderRadius: RADIUS.md
    },
    ink: { color: '#272b30' },
    disabled: { backgroundColor: surface },
    message: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: page,
      gap: page
    },
    receipt: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: SPACE.wide, gap: SPACE.block },
    seal: {
      justifyContent: 'center',
      alignItems: 'center',
      width: 86,
      height: 86,
      borderWidth: 3,
      borderRadius: RADIUS.pill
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
