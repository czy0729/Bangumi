/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 精炼天梯网格列表样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, PAGE_BG, pageStyles, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  return {
    wrap: { flex: 1 },
    loadingBox: {
      ...flexStyle({ justify: 'center' }),
      flex: 1,
      backgroundColor: _.select(...PAGE_BG)
    },
    list: { flex: 1, backgroundColor: _.select(...PAGE_BG) },
    grid: {
      paddingHorizontal: section.paddingHorizontal,
      paddingTop: SPACE.page,
      paddingBottom: _.bottom
    },
    cell: {
      alignItems: 'center',
      marginBottom: SPACE.block
    },
    titleRow: {
      ...flexStyle(),
      alignItems: 'center',
      justifyContent: 'center',
      maxWidth: '100%'
    },
    titleText: { flexShrink: 1 },
    empty: {
      paddingTop: SPACE.wide * 2,
      alignItems: 'center'
    },
    secondary: { color: _.select(...COLOR_SECONDARY) }
  }
})
