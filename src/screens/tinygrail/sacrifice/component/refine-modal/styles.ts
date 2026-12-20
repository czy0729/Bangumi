/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 精炼面板、圣殿信息与操作区
 */
import { _ } from '@stores'

export function isWide() {
  const { width, height } = _.window
  return width >= 680 || (width >= 560 && width > height)
}

export const memoStyles = _.memoStyles(() => {
  const { width, height } = _.window
  const wide = isWide()
  const compact = height < 720
  const inset = width < 360 ? 12 : 18
  const gap = compact ? 14 : 22
  const maxWidth = wide ? 880 : 560
  const portrait = wide
    ? Math.max(44, Math.min(192, Math.floor((height - 258) / 1.32), Math.floor(width * 0.22)))
    : compact
    ? 58
    : 76
  const secondary = _.isDark ? '#a6b4c9' : '#596575'
  const accent = _.isDark ? _.colorWarning : '#915200'
  const surface = _.isDark ? '#1e2c43' : _.colorTinygrailBg
  const line = _.isDark ? '#2a3a53' : '#dfe4eb'
  return {
    screen: { flex: 1, backgroundColor: _.colorTinygrailContainer },
    fill: { flex: 1 },
    secondary: { color: secondary },
    accent: { color: accent },
    nav: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      maxWidth,
      minHeight: compact ? 48 : 54,
      paddingLeft: Math.max(inset - 12, 0),
      paddingRight: inset
    },
    close: {
      justifyContent: 'center',
      alignItems: 'center',
      width: 44,
      height: 44
    },
    tab: {
      justifyContent: 'center',
      alignItems: 'center',
      minWidth: 44,
      minHeight: 44,
      paddingHorizontal: width < 360 ? 6 : 10
    },
    indicator: {
      position: 'absolute',
      bottom: 1,
      width: 20,
      height: 3,
      backgroundColor: _.colorWarning,
      borderRadius: 2
    },
    toggle: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 6 },
    track: {
      width: 30,
      height: 18,
      padding: 3,
      backgroundColor: secondary,
      borderRadius: 10
    },
    on: { alignItems: 'flex-end', backgroundColor: _.colorWarning },
    thumb: {
      width: 12,
      height: 12,
      backgroundColor: _.colorTinygrailContainer,
      borderRadius: 6
    },
    body: { flex: 1, alignSelf: 'center', width: '100%', maxWidth },
    wide: { flexDirection: 'row' },
    hero: {
      flexDirection: wide ? 'column' : 'row',
      justifyContent: 'center',
      alignItems: 'center',
      width: wide ? '32%' : undefined,
      marginTop: wide ? gap : 6,
      marginRight: wide ? 0 : inset,
      marginBottom: wide ? _.md : 0,
      marginLeft: inset,
      padding: compact ? 10 : 14,
      borderRadius: 18,
      overflow: 'hidden',
      gap: compact ? 10 : 14
    },
    portrait: {
      justifyContent: 'center',
      alignItems: 'center',
      width: portrait,
      height: Math.round(portrait * 1.32),
      backgroundColor: '#36435a',
      borderRadius: 10,
      overflow: 'hidden'
    },
    identity: { flex: 1, gap: 6 },
    identityWide: { alignItems: 'center', gap: 6 },
    white: { color: '#ffffff' },
    silver: { color: '#cad5e4' },
    gold: { color: '#ffce80', fontVariant: ['tabular-nums'] },
    level: { justifyContent: 'center', alignItems: 'center', minWidth: 80, gap: 3 },
    orbit: {
      position: 'absolute',
      width: 110,
      height: 110,
      borderWidth: 1,
      borderColor: '#ffce8026',
      borderRadius: 55
    },
    diamond: {
      position: 'absolute',
      width: 96,
      height: 96,
      borderWidth: 1,
      borderColor: '#ffce801c',
      transform: [{ rotate: '45deg' }]
    },
    content: { paddingHorizontal: inset, paddingTop: gap, paddingBottom: _.md },
    between: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: _.xs
    },
    center: { justifyContent: 'center', alignItems: 'center', minHeight: 44 },
    detail: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: _.sm },
    dot: { width: 8, height: 8, borderRadius: 4 },
    modes: { flexDirection: 'row', marginTop: 12, marginBottom: gap, gap: _.sm },
    mode: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: compact ? 62 : 74,
      paddingVertical: _.sm,
      backgroundColor: surface,
      borderWidth: 1,
      borderColor: 'transparent',
      borderRadius: 13,
      gap: 5
    },
    active: { backgroundColor: _.colorTinygrailActive, borderColor: _.colorWarning },
    check: {
      position: 'absolute',
      top: 5,
      right: 5,
      justifyContent: 'center',
      alignItems: 'center',
      width: 14,
      height: 14,
      backgroundColor: _.colorWarning,
      borderRadius: 7
    },
    bar: {
      flexDirection: 'row',
      height: 10,
      marginTop: 14,
      marginBottom: 8,
      borderRadius: 5,
      overflow: 'hidden',
      gap: 2
    },
    oddsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: compact ? 32 : 40,
      paddingVertical: _.xs,
      gap: _.sm
    },
    outcome: { minWidth: 40 },
    shift: { color: secondary, minWidth: 42 },
    preview: { flex: 1, color: secondary, fontVariant: ['tabular-nums'] },
    odds: { marginBottom: 6 },
    state: { flexShrink: 1, color: secondary, textAlign: 'right' },
    delta: { color: secondary, minWidth: 34, fontVariant: ['tabular-nums'] },
    percent: { minWidth: 52, fontVariant: ['tabular-nums'] },
    notice: { padding: 14, backgroundColor: surface, borderRadius: 13, gap: 6 },
    note: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: _.sm, gap: _.sm },
    noteText: { flex: 1, gap: _.xs },
    warning: { color: _.isDark ? '#ffacb6' : '#a12e40' },
    review: {
      marginBottom: gap,
      padding: 16,
      backgroundColor: surface,
      borderRadius: 14,
      gap: 12
    },
    divider: { height: _.hairlineWidth, backgroundColor: line },
    footer: {
      paddingHorizontal: inset,
      paddingTop: 12,
      paddingBottom: compact ? 10 : 16,
      borderTopWidth: _.hairlineWidth,
      borderColor: line,
      gap: 12
    },
    actions: { flexDirection: 'row', justifyContent: 'center', gap: _.sm },
    cancel: {
      justifyContent: 'center',
      alignItems: 'center',
      minWidth: 78,
      backgroundColor: surface,
      borderRadius: 13
    },
    primary: {
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      maxWidth: 480,
      minHeight: 50,
      padding: _.sm,
      backgroundColor: _.colorWarning,
      borderRadius: 13
    },
    ink: { color: '#272B30' },
    disabled: { backgroundColor: surface },
    message: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: inset,
      gap: _.md
    },
    receipt: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: _.md, gap: 12 },
    seal: {
      justifyContent: 'center',
      alignItems: 'center',
      width: 86,
      height: 86,
      borderWidth: 3,
      borderRadius: 43
    },
    section: { marginBottom: gap, gap: _.sm },
    record: {
      paddingVertical: 12,
      borderBottomWidth: _.hairlineWidth,
      borderBottomColor: line,
      gap: _.xs
    },
    empty: { paddingVertical: _.md }
  }
})
