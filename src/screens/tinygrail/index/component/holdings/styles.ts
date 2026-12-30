/*
 * @Author: czy0729
 * @Date: 2026-12-29 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 18:00:00
 *
 * 首页持仓列表样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { menuCardStyle } from '../menu-item/styles'

export const memoStyles = _.memoStyles(() => ({
  card: menuCardStyle(),
  tradeRow: {
    paddingHorizontal: _.window.width < 360 ? SPACE.row : SPACE.block,
    paddingVertical: SPACE.inline
  }
}))
