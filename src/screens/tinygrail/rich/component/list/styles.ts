/*
 * @Author: czy0729
 * @Date: 2026-12-24 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:20:00
 *
 * 番市首富列表样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, PAGE_BG, SPACE, pageStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  return {
    listScroll: { flex: 1, backgroundColor: _.select(...PAGE_BG) },
    loading: { flex: 1, backgroundColor: _.colorTinygrailContainer },
    failed: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      flex: 1,
      alignItems: 'center',
      backgroundColor: _.colorTinygrailContainer
    },
    failedText: {
      color: _.select(...COLOR_SECONDARY)
    },
    empty: {
      paddingVertical: SPACE.huge,
      alignItems: 'center',
      backgroundColor: _.colorTinygrailContainer
    },
    listContent: {
      width: '100%',
      maxWidth: section.maxWidth,
      alignSelf: 'center',
      paddingBottom: _.bottom,
      backgroundColor: _.select(...PAGE_BG)
    },
    footerText: {
      paddingVertical: SPACE.block,
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    }
  }
})
