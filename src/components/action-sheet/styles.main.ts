/*
 * @Author: czy0729
 * @Date: 2023-12-12 22:11:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 面板布局与上拉延伸区
 */
import { _ } from '@stores'
import { OVERDRAG } from './ds'

export const memoStyles = _.memoStyles(() => ({
  actionSheet: {
    position: 'absolute',
    zIndex: 2,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  content: {
    position: 'absolute',
    zIndex: 4,
    right: 0,
    bottom: _.web(0, -OVERDRAG),
    left: 0,
    paddingBottom: _.web(0, OVERDRAG),
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel1),
    borderTopRightRadius: _.web(_.radiusLg, 24),
    borderTopLeftRadius: _.web(_.radiusLg, 24),
    overflow: 'hidden'
  }
}))
