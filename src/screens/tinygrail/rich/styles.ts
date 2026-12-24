/*
 * @Author: czy0729
 * @Date: 2026-12-24 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 23:50:00
 *
 * 番市首富页面样式
 */
import { _ } from '@stores'
import { PAGE_BG } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  page: { flex: 1, backgroundColor: _.select(...PAGE_BG) }
}))
