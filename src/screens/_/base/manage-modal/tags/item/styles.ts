/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 单个标签按钮样式
 */
import { _ } from '@stores'
import { WEB } from '@constants'

export const memoStyles = _.memoStyles(() => ({
  touchTag: {
    marginRight: _.sm - 2,
    marginBottom: _.sm - 1
  },
  previous: {
    position: 'absolute',
    top: 0,
    left: 0
  },
  tag: {
    paddingVertical: _.xs - _.select(1, WEB ? 1 : 2),
    paddingHorizontal: _.sm - _.select(2, WEB ? 2 : 3),
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel2),
    borderWidth: WEB ? _.select(1, 0) : 1,
    borderColor: _.select(_.colorBorder, _._colorDarkModeLevel2),
    borderRadius: _.radiusXs
  },
  selected: {
    backgroundColor: _.select(_.colorPrimaryLight, WEB ? _._colorDarkModeLevel2 : _.colorMainLight),
    borderColor: _.select(_.colorPrimaryBorder, WEB ? _._colorDarkModeLevel2 : _.colorMain)
  }
}))
