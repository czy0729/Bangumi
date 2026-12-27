/*
 * @Author: czy0729
 * @Date: 2022-11-07 13:58:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 03:35:00
 */
import { _ } from '@stores'
import { COLOR_HERO_GOLD, SPACE, pageStyles } from '@tinygrail/ui'

export { heroGradient } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { scroll, section } = pageStyles()
  return {
    container: scroll,
    backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: '100%' },
    breath: { position: 'absolute', top: 0, left: 0, right: 0, bottom: SPACE.wide },
    maskSolid: { flex: 1, backgroundColor: '#000' },
    maskFade: { height: SPACE.wide * 3 },
    transparent: { flex: 1, backgroundColor: 'transparent' },
    surface: { marginTop: -SPACE.wide },
    pageBackground: {
      position: 'absolute',
      top: SPACE.wide,
      left: 0,
      right: 0,
      bottom: -_.window.height,
      backgroundColor: scroll.backgroundColor
    },
    cover: { overflow: 'hidden', paddingBottom: SPACE.wide + SPACE.row },
    meteor: { position: 'absolute', top: -6, left: -64 },
    trail: { color: _.select(...COLOR_HERO_GOLD) },
    content: { ...section, paddingTop: SPACE.inline, gap: SPACE.row },
    body: {
      ...section,
      paddingTop: 0,
      gap: SPACE.row,
      paddingBottom: SPACE.page + _.tabBarHeight
    }
  }
})
