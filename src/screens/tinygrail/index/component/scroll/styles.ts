/*
 * @Author: czy0729
 * @Date: 2022-11-07 13:58:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 首页场景强调色与封面布局
 */
import { _, systemStore } from '@stores'
import { COLOR_HERO_ACCENT, COLOR_HERO_GOLD, SPACE, pageStyles } from '@tinygrail/ui'
import { RAIN } from './rain/styles'
import { SAKURA } from './sakura/styles'
import { SUMMER } from './summer/styles'
import { WINDMILL } from './windmill/styles'

export function heroAccent() {
  if (_.isDark) {
    const scene = systemStore.setting.tinygrailNightScene
    if (scene === 'ink') return '#c2d4eb'
    if (scene === 'prayer') return '#dbaec6'
    if (scene === 'cosmonaut') return '#ffcfb9'
    if (scene === 'aurora') return '#acffe4'
    if (scene === 'rain') return RAIN.accent
    return scene === 'summer' ? SUMMER.accent : COLOR_HERO_GOLD[1]
  }
  const scene = systemStore.setting.tinygrailDayScene
  if (scene === 'afterSchool') return '#205f81'
  if (scene === 'hanaikada') return '#296b75'
  if (scene === 'sakura') return SAKURA.accent
  if (scene === 'windmill') return WINDMILL.accent
  return scene === 'wheat' ? COLOR_HERO_GOLD[0] : COLOR_HERO_ACCENT[0]
}

export const memoStyles = _.memoStyles(() => {
  const { scroll, section } = pageStyles()
  const sand = _.select('#e3e8ee', '#080e16')
  return {
    container: scroll,
    sky: { backgroundColor: _.select('#eceff3', '#111e32') },
    transparent: { flex: 1, backgroundColor: 'transparent' },
    scrolling: { flex: 1, marginTop: -SPACE.wide },
    scrollingBg: {
      position: 'absolute',
      top: SPACE.wide,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: sand
    },
    holdingsSection: { ...section, paddingTop: 0 },
    menuCorners: {
      position: 'absolute',
      top: 0,
      right: section.paddingHorizontal,
      left: section.paddingHorizontal
    },
    cover: { overflow: 'hidden', paddingBottom: SPACE.wide + SPACE.row },
    classroom: { paddingBottom: SPACE.wide + SPACE.row + 36 },
    content: { ...section, paddingTop: SPACE.inline },
    figures: { ...section, paddingTop: SPACE.inline, gap: SPACE.row },
    body: {
      ...section,
      paddingTop: 0,
      gap: SPACE.row
    }
  }
})
