/*
 * @Author: czy0729
 * @Date: 2025-05-02 06:00:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { HEADER_ICON, PAGE_BG } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  background: {
    backgroundColor: _.select(...PAGE_BG)
  },
  touch: {
    ...flexStyle({ justify: 'center' }),
    height: HEADER_ICON.touchHeight,
    paddingHorizontal: HEADER_ICON.paddingHorizontal,
    marginRight: HEADER_ICON.trailingGap
  }
}))
