/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 */
import { _ } from '@stores'
import { PAGE_BG } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  scroll: { flex: 1, backgroundColor: _.select(...PAGE_BG) },
  content: { paddingBottom: _.bottom }
}))
