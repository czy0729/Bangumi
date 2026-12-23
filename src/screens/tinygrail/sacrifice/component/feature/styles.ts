/*
 * @Author: czy0729
 * @Date: 2026-12-20 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 资产重组卡片布局
 */
import { _ } from '@stores'
import { SPACE, cardStyle, pageStyles } from '@tinygrail/ui'

/** 各板块共用小圣杯主题蓝 _.colorTinygrailPrimary */
export function headerGradient(expanded: boolean = true) {
  const primary = _.colorTinygrailPrimary
  const fade = (alpha: number) => primary.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`)
  return {
    colors: [fade(_.isDark ? 0.14 : 0.12), fade(0)],
    start: { x: 0, y: 0 },
    end: { x: expanded ? 0.92 : 0.52, y: 0.2 },
    hue: false
  } as const
}

export const memoStyles = _.memoStyles(() => {
  const { scroll, section } = pageStyles()
  return {
    scroll,
    section,
    card: cardStyle(),
    panel: { padding: SPACE.block }
  }
})
