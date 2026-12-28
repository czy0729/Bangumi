/*
 * @Author: czy0729
 * @Date: 2023-03-19 16:09:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-15 05:37:02
 */
import { _ } from '@stores'
import { H_TABBAR, TABS } from '../../../ds'

export const memoStyles = _.memoStyles(() => {
  const W_TAB_BAR_LEFT = _.r(72)
  const W_TAB = (_.window.width - W_TAB_BAR_LEFT) / TABS.length
  const W_INDICATOR = _.r(16)

  return {
    tabBar: {
      paddingLeft: W_TAB_BAR_LEFT,
      backgroundColor: _.select(_.colorPlain, _.deepDark ? _._colorPlain : _._colorDarkModeLevel1),
      borderBottomWidth: _.select(_.hairlineWidth, 0),
      borderBottomColor: _.colorBorder,
      shadowOpacity: 0,
      elevation: 0
    },
    tab: {
      width: W_TAB,
      height: H_TABBAR
    },
    label: {
      padding: 0
    },
    indicator: {
      width: W_INDICATOR,
      height: 4,
      marginLeft: (W_TAB - W_INDICATOR) / 2 + W_TAB_BAR_LEFT,
      backgroundColor: _.colorMain,
      borderRadius: 4
    }
  }
})
