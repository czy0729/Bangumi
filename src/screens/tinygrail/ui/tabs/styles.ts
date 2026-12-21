/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯选项卡样式
 */
import { _ } from '@stores'
import { W_INDICATOR } from './ds'

export const memoStyles = _.memoStyles(() => ({
  tabBar: {
    backgroundColor: _.ios(
      'transparent',
      _.select('transparent', _.deepDark ? _._colorPlain : _._colorDarkModeLevel1)
    ),
    borderBottomWidth: _.select(
      _.ios(0, _.hairlineWidth),
      _.deepDark ? 0 : _.hairlineWidth
    ),
    borderBottomColor: _.colorBorder,
    elevation: 0
  },
  tab: {
    height: _.r(48)
  },
  label: {
    padding: 0
  },
  indicator: {
    width: W_INDICATOR,
    height: 4,
    backgroundColor: _.colorMain,
    borderRadius: 4
  }
}))
