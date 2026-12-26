/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志列表样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  list: {
    flex: 1,
    backgroundColor: _.colorTinygrailContainer
  },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingBottom: _.bottom,
    backgroundColor: _.colorTinygrailContainer
  },
  state: {
    flex: 1,
    backgroundColor: _.colorTinygrailContainer
  },
  reset: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    flex: 1,
    paddingHorizontal: SPACE.page
  },
  empty: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    paddingVertical: SPACE.huge
  },
  secondary: {
    color: _.select(...COLOR_SECONDARY)
  },
  footer: {
    paddingVertical: SPACE.row
  }
}))
