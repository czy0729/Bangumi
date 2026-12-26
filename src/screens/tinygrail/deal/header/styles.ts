/*
 * @Author: czy0729
 * @Date: 2022-11-08 20:35:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { _ } from '@stores'
import { BADGE, COLOR_CARD, SPACE, quoteStyles } from '@tinygrail/ui'
import { badgeBaseStyle } from '@tinygrail/ui/surface'

export const memoStyles = _.memoStyles(() => ({
  background: {
    backgroundColor: _.select(...COLOR_CARD)
  },
  container: {
    paddingHorizontal: _._wind,
    paddingVertical: SPACE.micro
  },
  back: {
    marginLeft: -SPACE.row
  },
  row: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    backgroundColor: 'transparent'
  },
  name: {
    flexShrink: 1,
    minWidth: 0
  },
  level: {
    marginLeft: SPACE.inline,
    flexShrink: 0
  },
  quote: {
    ...badgeBaseStyle(),
    flexShrink: 0,
    borderRadius: BADGE.borderRadius
  },
  id: {
    flexShrink: 0
  },
  ...quoteStyles()
}))
