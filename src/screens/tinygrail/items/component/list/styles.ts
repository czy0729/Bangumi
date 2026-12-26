/*
 * @Author: czy0729
 * @Date: 2026-12-26 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:20:00
 *
 * 道具列表样式
 */
import { _ } from '@stores'
import { PAGE_BG, pageStyles, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  state: {
    flex: 1,
    backgroundColor: _.select(...PAGE_BG)
  },
  content: {
    ...pageStyles().section,
    paddingTop: SPACE.block,
    paddingBottom: _.bottom
  }
}))
