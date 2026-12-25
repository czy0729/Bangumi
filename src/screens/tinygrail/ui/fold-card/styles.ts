/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 07:00:00
 *
 * 折叠渐变卡片样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { cardStyle, pageStyles } from '../surface'
import { COLOR_SECONDARY, CONTROL, SPACE } from '../theme'

/** 折叠标题共用小圣杯主题蓝渐隐 */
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
  const { section } = pageStyles()
  const secondary = _.select(...COLOR_SECONDARY)
  return {
    section,
    card: cardStyle(),
    header: {
      ...flexStyle(),
      minHeight: _.window.height < 720 ? CONTROL.field : CONTROL.hero,
      paddingHorizontal: SPACE.block,
      gap: SPACE.block
    },
    title: { flexShrink: 0, color: _.colorTinygrailPlain },
    summary: {
      flex: 1,
      textAlign: 'right',
      color: secondary,
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    secondary: { color: secondary },
    panel: { padding: SPACE.block }
  }
})
