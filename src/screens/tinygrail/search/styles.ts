/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:25:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2022-11-11 04:55:01
 */
import { _ } from '@stores'
import { COLOR_SECONDARY, NARROW_WIDTH, pageStyles, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page
  return {
    column: {
      flex: 1,
      width: '100%',
      maxWidth: pageStyles().section.maxWidth,
      alignSelf: 'center'
    },
    content: {
      paddingBottom: _.bottom
    },
    heading: {
      gap: SPACE.row,
      paddingHorizontal: inset,
      paddingTop: SPACE.block,
      paddingBottom: SPACE.inline
    },
    secondary: {
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    empty: {
      gap: SPACE.row,
      paddingHorizontal: inset,
      paddingVertical: SPACE.huge
    }
  }
})
