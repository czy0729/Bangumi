/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志列表样式
 */
import { _ } from '@stores'
import { SPACE } from '../../theme'

export const memoStyles = _.memoStyles(() => ({
  body: { flex: 1 },
  list: {
    flex: 1,
    backgroundColor: _.colorTinygrailContainer
  },
  content: {
    paddingBottom: SPACE.row
  },
  maskTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  maskBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  loading: {
    flex: 1,
    backgroundColor: _.colorTinygrailContainer
  }
}))
