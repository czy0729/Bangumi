/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 放送日期缩略图样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  preview: {
    width: 72,
    maxWidth: '100%',
    height: 36
  },
  date: {
    width: 18,
    height: 4,
    marginBottom: 3,
    borderRadius: 2,
    backgroundColor: _.colorDesc
  },
  tab: {
    width: 7,
    height: 7,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  current: {
    backgroundColor: _.colorDesc
  },
  slot: {
    height: 9,
    borderRadius: 3,
    backgroundColor: _.colorBorder
  }
}))
