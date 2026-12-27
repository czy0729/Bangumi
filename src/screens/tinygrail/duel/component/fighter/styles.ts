/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 大厅角色封面样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const VS_WIDTH = 64

export function posterSize() {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  const width = Math.min(144, (_.window.width - 2 * inset - VS_WIDTH - SPACE.row) / 2)
  return { width, height: Math.round((width * 4) / 3) }
}

export const memoStyles = _.memoStyles(() => ({
  wrap: { ...flexStyle({ direction: 'column' }), flex: 1, maxWidth: 164 },
  poster: posterSize(),
  caption: { maxWidth: '100%', marginTop: SPACE.row, gap: SPACE.inline },
  name: { flexShrink: 1, color: _.colorTinygrailPlain, lineHeight: 22 }
}))
