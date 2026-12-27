/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析页面样式
 */
import { _ } from '@stores'
import { HEADER_ICON, PAGE_BG, pageStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  background: { backgroundColor: _.select(...PAGE_BG) },
  column: { ...pageStyles().section, flex: 1 },
  refresh: { paddingHorizontal: HEADER_ICON.paddingHorizontal }
}))
