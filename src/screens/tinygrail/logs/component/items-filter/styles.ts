/*
 * @Author: czy0729
 * @Date: 2025-04-21 22:36:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 道具日志筛选样式
 */
import { _ } from '@stores'
import { COLOR_LINE, NARROW_WIDTH, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    backgroundColor: _.colorTinygrailContainer,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.select(...COLOR_LINE)
  },
  bar: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page,
    paddingVertical: SPACE.row
  },
  segment: {
    width: '100%'
  }
}))
