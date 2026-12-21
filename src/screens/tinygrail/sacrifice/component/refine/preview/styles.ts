/*
 * @Author: czy0729
 * @Date: 2024-03-13 06:10:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿股息预览样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const size = _.window.width < 360 ? CONTROL.small : CONTROL.regular
  return {
    step: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      width: size,
      height: size,
      backgroundColor: _.select('#eef2f7', '#202e43'),
      borderRadius: size / 2
    },
    fill: { flex: 1 },
    row: { ...flexStyle(), gap: SPACE.row },
    accent: { color: _.select(...COLOR_ACCENT) },
    secondary: { color: _.select(...COLOR_SECONDARY) }
  }
})
