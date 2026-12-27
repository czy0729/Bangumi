/*
 * @Author: czy0729
 * @Date: 2022-11-11 00:54:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产范围与摘要样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  controls: {
    gap: _.window.width < 360 ? SPACE.inline : SPACE.row,
    marginBottom: SPACE.row
  },
  chip: {
    paddingLeft: _.window.width < 360 ? SPACE.inline : SPACE.row,
    paddingRight: SPACE.inline,
    gap: SPACE.micro
  },
  total: { flex: 1, paddingHorizontal: SPACE.inline }
}))
