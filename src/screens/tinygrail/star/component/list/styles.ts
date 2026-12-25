/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:05:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:50:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE, pageStyles } from '@tinygrail/ui'
import { GRID_GAP } from '../../ds'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  const bg = _.colorTinygrailContainer
  return {
    listScroll: {
      flex: 1,
      backgroundColor: bg
    },
    placeholder: {
      ...flexStyle({ align: 'center', justify: 'center' }),
      flex: 1,
      backgroundColor: bg
    },
    loading: {
      flex: 1,
      backgroundColor: bg
    },
    retry: {
      minHeight: 44,
      paddingHorizontal: SPACE.block,
      justifyContent: 'center'
    },
    failedText: {
      color: _.select(...COLOR_SECONDARY)
    },
    empty: {
      paddingVertical: SPACE.huge,
      alignItems: 'center',
      backgroundColor: bg
    },
    summary: {
      ...flexStyle({ align: 'center' }),
      paddingHorizontal: section.paddingHorizontal,
      paddingVertical: section.paddingTop
    },
    label: {
      marginLeft: SPACE.inline,
      marginRight: SPACE.row,
      color: _.select(...COLOR_SECONDARY)
    },
    summaryValue: {
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: section.maxWidth,
      alignSelf: 'center',
      paddingHorizontal: section.paddingHorizontal,
      paddingBottom: _.bottom,
      backgroundColor: bg
    },
    cellGap: {
      marginRight: GRID_GAP
    }
  }
})
