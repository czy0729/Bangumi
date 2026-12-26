/*
 * @Author: czy0729
 * @Date: 2026-12-26 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:00:00
 *
 * 我的道具页面样式
 */
import { _ } from '@stores'
import { PAGE_BG } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  page: {
    flex: 1,
    backgroundColor: _.select(...PAGE_BG)
  }
}))
