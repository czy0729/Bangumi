/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  duration: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    marginRight: _.sm,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel1),
    borderColor: _.select(_.colorBg, _._colorDarkModeLevel1),
    borderRadius: _.radiusXs,
    overflow: 'hidden'
  }
}))
