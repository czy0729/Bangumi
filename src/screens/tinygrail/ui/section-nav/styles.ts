/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 页内分区导航样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, SPACE } from '../theme'

const MARK_SIZE = 9

export const memoStyles = _.memoStyles(() => {
  const page = _.window.width < 360 ? SPACE.block : SPACE.page
  const line = _.select(...COLOR_LINE)
  return {
    topNav: {
      paddingTop: SPACE.block,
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
    indicatorSlot: {
      ...flexStyle({ justify: 'center' }),
      position: 'absolute',
      bottom: SPACE.block + SPACE.micro,
      left: 0,
      height: MARK_SIZE
    },
    navDivider: {
      width: _.hairlineWidth,
      height: 18,
      marginHorizontal: SPACE.inline,
      backgroundColor: line
    }
  }
})
