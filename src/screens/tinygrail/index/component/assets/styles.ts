/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:01:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { CONTROL, SPACE, heroStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  ...heroStyles(),
  actions: {
    ...flexStyle({ justify: 'between' }),
    paddingHorizontal: SPACE.row
  },
  action: { ...flexStyle(), gap: SPACE.inline, minHeight: CONTROL.regular }
}))