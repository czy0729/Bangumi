/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:21:02
 *
 * 对战规则样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  modalBody: { maxHeight: Math.floor(_.window.height * 0.58), width: '100%' },
  rules: { padding: 16, gap: 14 },
  paragraph: { lineHeight: 21 },
  effects: { gap: 6 },
  effect: { flexDirection: 'row', alignItems: 'center', minHeight: 30, gap: 3 },
  effectText: { flex: 1, marginLeft: 4, lineHeight: 18 }
}))
