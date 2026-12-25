/*
 * @Author: czy0729
 * @Date: 2026-12-26 04:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:50:00
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    backgroundColor: _.colorTinygrailContainer
  },
  tab: {
    paddingHorizontal: SPACE.inline
  }
}))
