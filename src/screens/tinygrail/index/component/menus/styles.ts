/*
 * @Author: czy0729
 * @Date: 2019-09-14 20:37:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { _ } from '@stores'
import { SPACE, cardStyle } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  card: cardStyle(),
  tradeRow: { paddingHorizontal: SPACE.block, paddingVertical: SPACE.inline },
  grid: { gap: _.window.height < 720 ? SPACE.row : SPACE.block },
  tools: { paddingHorizontal: SPACE.block }
}))
