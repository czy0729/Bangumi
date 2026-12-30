/*
 * @Author: czy0729
 * @Date: 2024-07-10 10:54:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  tabs: {
    paddingHorizontal: _.xs,
    flex: 1,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  },
  split: {
    width: 2,
    height: 12,
    marginRight: 2,
    marginLeft: 12,
    backgroundColor: _.select(_.colorIcon, '#777'),
    borderRadius: _.radiusSm,
    overflow: 'hidden',
    opacity: 0.64
  }
}))
