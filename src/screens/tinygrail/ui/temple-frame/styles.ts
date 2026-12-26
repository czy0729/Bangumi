/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:21:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:48:32
 *
 * 圣殿外框样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_TEMPLE_PLACEHOLDER, FRAME, FRAME_RADIUS, RADIUS } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  frame: {
    flex: 1,
    padding: FRAME,
    borderRadius: FRAME_RADIUS,
    overflow: 'hidden'
  },
  inset: {
    flex: 1,
    backgroundColor: _.select(...COLOR_TEMPLE_PLACEHOLDER),
    borderRadius: FRAME_RADIUS - FRAME,
    overflow: 'hidden'
  },
  refine: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 100,
    top: 0,
    right: 0,
    gap: 3,
    paddingLeft: 6,
    paddingRight: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: 12,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    overflow: 'hidden'
  },
  refineCompact: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 100,
    top: 0,
    right: 0,
    paddingLeft: 3,
    paddingRight: 4,
    paddingVertical: 1,
    borderBottomLeftRadius: RADIUS.xs,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    overflow: 'hidden'
  },
  number: { fontVariant: ['tabular-nums'] }
}))
