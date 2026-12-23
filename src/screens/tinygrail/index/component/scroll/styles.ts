/*
 * @Author: czy0729
 * @Date: 2022-11-07 13:58:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { _ } from '@stores'
import { SPACE, pageStyles } from '@tinygrail/ui'

export { heroGradient } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { scroll, section } = pageStyles()
  return {
    container: scroll,
    backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: '100%' },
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
    content: { ...section, paddingTop: SPACE.inline, gap: SPACE.row },
    body: {
      ...section,
      paddingTop: 0,
      gap: section.paddingTop,
      paddingBottom: SPACE.page + _.tabBarHeight
    }
  }
})