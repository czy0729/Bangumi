/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:01:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 11:55:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_HERO_ACCENT, CONTROL, SPACE, heroStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  ...heroStyles(),
  total: { color: _.select(...COLOR_HERO_ACCENT), fontVariant: ['tabular-nums'] },
  change: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: -SPACE.inline
  },
  actions: {
    ...flexStyle({ justify: 'center' }),
    paddingHorizontal: SPACE.row,
    marginTop: -SPACE.inline,
    gap: SPACE.wide
  },
  action: { ...flexStyle(), gap: SPACE.inline, minHeight: CONTROL.regular }
}))
