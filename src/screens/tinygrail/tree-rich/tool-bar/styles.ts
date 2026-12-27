/*
 * @Author: czy0729
 * @Date: 2022-11-11 02:18:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富指标栏样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const styles = _.create({
  controls: { gap: SPACE.row, marginBottom: SPACE.row },
  chip: {
    paddingLeft: SPACE.row,
    paddingRight: SPACE.inline,
    gap: SPACE.micro
  },
  total: { flex: 1, paddingHorizontal: SPACE.inline }
})
