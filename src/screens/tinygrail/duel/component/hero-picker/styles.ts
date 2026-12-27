/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 选择出战圣殿弹窗样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  modalBody: { maxHeight: Math.floor(_.window.height * 0.58), width: '100%' },
  grid: {
    ...flexStyle({ wrap: 'wrap', align: 'start' }),
    width: '100%',
    padding: SPACE.block,
    gap: SPACE.block
  },
  tip: { width: '100%' },
  title: { maxWidth: '100%', gap: SPACE.inline },
  name: { flexShrink: 1 },
  check: { position: 'absolute', left: SPACE.row, top: SPACE.row }
}))
