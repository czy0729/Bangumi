/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:38:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:59:00
 */
import { _ } from '@stores'
import { PAGE_BG } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  return {
    page: { flex: 1, backgroundColor: _.select(...PAGE_BG) },
    headerBg: { backgroundColor: _.colorTinygrailContainer }
  }
})
