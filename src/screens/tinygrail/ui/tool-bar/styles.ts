/*
 * @Author: czy0729
 * @Date: 2022-11-07 15:30:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:05:00
 */
import { _ } from '@stores'
import { COLOR_LINE, COLOR_WASH, CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => {
  const line = _.select(...COLOR_LINE)
  return {
    filterTouch: { height: CONTROL.touch, justifyContent: 'center' },
    filterChip: { backgroundColor: _.select(...COLOR_WASH) },
    divider: {
      width: _.hairlineWidth,
      height: 14,
      marginHorizontal: SPACE.row,
      backgroundColor: line
    },
    container: {
      paddingLeft: _.sm,
      height: CONTROL.field,
      borderBottomWidth: _.hairlineWidth,
      borderBottomColor: line
    },
    contentContainerStyle: {
      height: CONTROL.touch,
      paddingRight: _._wind
    },
    item: {
      height: CONTROL.touch,
      paddingHorizontal: 6
    }
  }
})
