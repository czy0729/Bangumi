/*
 * @Author: czy0729
 * @Date: 2022-09-01 14:04:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 放送列表与单日星期栏样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  pager: {
    flex: 1
  },
  tabBar: {
    backgroundColor: _.colorPlain,
    elevation: 0
  },
  tab: {
    width: _.window.width / 7,
    height: 54,
    padding: 0
  },
  indicator: {
    width: 16,
    height: 3,
    marginLeft: (_.window.width / 7 - 16) / 2,
    backgroundColor: _.colorMain,
    borderRadius: 3
  },
  contentContainerStyle: {
    paddingRight: _.wind - _._wind,
    paddingLeft: _.wind - _.device(_._wind, _._wind + 8)
  },
  section: {
    flex: 1,
    paddingTop: _.xs,
    paddingBottom: _.md,
    paddingLeft: _._wind,
    backgroundColor: _.colorPlain
  }
}))
