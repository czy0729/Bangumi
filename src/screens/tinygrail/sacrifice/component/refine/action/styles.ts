/*
 * @Author: czy0729
 * @Date: 2024-03-11 19:19:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 精炼入口样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  button: {
    ...flexStyle({ justify: 'center' }),
    width: '100%',
    minHeight: CONTROL.field,
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.row,
    marginTop: _.window.height < 720 ? SPACE.row : SPACE.block,
    borderRadius: RADIUS.md,
    backgroundColor: _.isDark ? '#efbc82' : '#f5c16e',
    position: 'relative'
  },
  label: { color: '#272b30' },
  arrow: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: SPACE.block
  }
}))
