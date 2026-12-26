/*
 * @Author: czy0729
 * @Date: 2022-11-08 20:32:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { CONTROL, SPACE } from '@tinygrail/ui'
import { cutStyles, ROW_HEIGHT } from '../../styles'

export const DEPTH_LEVELS = 5
const BAR_HEIGHT = ROW_HEIGHT - SPACE.micro

export function barGradient(color: string) {
  const fade = (alpha: number) => color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`)
  return {
    colors: [fade(_.isDark ? 0.32 : 0.24), fade(_.isDark ? 0.1 : 0.07)],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    hue: false
  } as const
}

export const styles = _.create({
  header: {
    minHeight: ROW_HEIGHT
  },
  list: {
    flexGrow: 1,
    minHeight: ROW_HEIGHT * DEPTH_LEVELS
  },
  current: {
    flexShrink: 1,
    minHeight: CONTROL.touch,
    justifyContent: 'center',
    marginRight: SPACE.inline
  },
  level: {
    justifyContent: 'center'
  },
  row: {
    ...flexStyle(),
    minHeight: ROW_HEIGHT
  },
  mark: {
    position: 'absolute',
    left: -SPACE.block
  },
  bar: {
    position: 'absolute',
    right: 0,
    height: BAR_HEIGHT,
    overflow: 'hidden'
  },
  fill: {
    flex: 1,
    opacity: 0.62
  },
  pressed: { opacity: 1 },
  ...cutStyles(BAR_HEIGHT)
})
