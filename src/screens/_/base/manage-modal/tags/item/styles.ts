/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 06:30:00
 *
 * 单个标签按钮样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  touchTag: {
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  },
  tag: {
    paddingVertical: _.xs - 1,
    paddingHorizontal: _.sm - 2,
    marginRight: _.sm - 2,
    marginBottom: _.sm - 1,
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel2),
    borderWidth: _.select(1, 0),
    borderColor: _.colorBorder,
    borderRadius: _.radiusXs
  },
  selected: {
    backgroundColor: _.select(_.colorPrimaryLight, _._colorDarkModeLevel2),
    borderColor: _.select(_.colorPrimaryBorder, _._colorDarkModeLevel2)
  }
}))
