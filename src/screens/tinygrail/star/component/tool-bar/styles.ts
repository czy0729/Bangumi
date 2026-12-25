/*
 * @Author: czy0729
 * @Date: 2026-12-26 04:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:20:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE, CONTROL, SPACE } from '@tinygrail/ui'
import { getPageInset } from '../../utils'

export const memoStyles = _.memoStyles(() => {
  const inset = getPageInset(_.window.width)
  return {
    wrap: {
      backgroundColor: _.colorTinygrailContainer,
      borderBottomWidth: _.hairlineWidth,
      borderBottomColor: _.select(...COLOR_LINE)
    },
    bar: {
      ...flexStyle({ align: 'center' }),
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
      paddingVertical: SPACE.inline,
      paddingHorizontal: inset
    },
    labelBox: {
      flexShrink: 0,
      height: CONTROL.chip
    },
    divider: {
      marginHorizontal: SPACE.row
    },
    strip: {
      flex: 1,
      minWidth: 0
    }
  }
})
