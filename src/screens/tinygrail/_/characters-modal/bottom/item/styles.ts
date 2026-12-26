/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  root: {
    ...flexStyle({ align: 'center' }),
    flex: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  main: {
    ...flexStyle({ align: 'center' }),
    flex: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  text: {
    flex: 1,
    minWidth: 0
  },
  nameLine: {
    ...flexStyle({ align: 'center' }),
    gap: SPACE.inline
  },
  name: {
    flexShrink: 1,
    color: _.colorTinygrailPlain
  },
  changeLine: {
    ...flexStyle({ align: 'center', wrap: 'wrap' }),
    gap: SPACE.inline
  },
  status: {
    flexShrink: 0
  }
}))
