/*
 * @Author: czy0729
 * @Date: 2026-06-26 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 06:05:21
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  touch: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  compact: {
    letterSpacing: -0.1
  },
  badge: {
    paddingTop: 2,
    paddingHorizontal: 6,
    paddingBottom: 3,
    marginLeft: 4,
    marginRight: -2,
    backgroundColor: _.select(_.colorBg, _.colorDarkModeLevel1),
    borderRadius: _.radiusXs
  }
}))
