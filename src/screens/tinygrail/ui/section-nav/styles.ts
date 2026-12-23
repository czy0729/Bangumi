/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:12:00
 *
 * 页内分区导航样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => {
  const page = _.window.width < 360 ? SPACE.block : SPACE.page
  const line = _.select(...COLOR_LINE)
  return {
    topNav: {
      borderBottomWidth: _.hairlineWidth,
      borderBottomColor: line,
      backgroundColor: _.colorTinygrailContainer
    },
    navScroll: { width: '100%', maxWidth: 600, alignSelf: 'center' },
    navRow: {
      ...flexStyle(),
      paddingLeft: Math.max(page - SPACE.inline, SPACE.inline),
      paddingRight: page
    },
    navEqual: { width: '100%', maxWidth: 600, alignSelf: 'center' },
    navTab: {
      ...flexStyle({ direction: 'column', justify: 'start' }),
      paddingTop: SPACE.row
    },
    indicatorSlot: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0
    },
    navDivider: {
      width: _.hairlineWidth,
      height: 18,
      marginHorizontal: SPACE.inline,
      backgroundColor: line
    }
  }
})
