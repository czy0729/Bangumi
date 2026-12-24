/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 圣殿封面样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_TEMPLE_PLACEHOLDER, FRAME_RADIUS } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  box: {
    backgroundColor: _.select(...COLOR_TEMPLE_PLACEHOLDER),
    overflow: 'hidden'
  },
  framedBox: { borderRadius: FRAME_RADIUS },
  fill: { position: 'absolute', top: 0, left: 0 },
  skeletonFill: { position: 'absolute', top: 0, left: 0 },
  fallback: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    flex: 1,
    alignItems: 'center'
  }
}))
