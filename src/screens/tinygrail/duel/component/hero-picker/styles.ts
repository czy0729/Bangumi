/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 选择出战圣殿弹窗样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  modalBody: { maxHeight: Math.floor(_.window.height * 0.58), width: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: { width: '50%', padding: 3 },
  tip: { width: '100%', paddingVertical: 8 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  selected: { backgroundColor: _.colorTinygrailActive, borderColor: _.colorWarning },
  blank: { width: 36, height: 46, borderRadius: 6, backgroundColor: _.colorTinygrailBorder },
  level: { flexDirection: 'row', alignItems: 'center', marginTop: 4 }
}))
