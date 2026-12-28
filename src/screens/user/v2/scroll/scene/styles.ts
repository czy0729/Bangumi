/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 分类列表与加载占位样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  loading: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: _.colorPlain
  },
  list: {
    paddingBottom: _.bottom
  },
  grid: {
    paddingLeft: _.wind - _._wind - _.device(0, 8),
    paddingRight: _.wind - _._wind,
    paddingBottom: _.bottom
  }
}))
