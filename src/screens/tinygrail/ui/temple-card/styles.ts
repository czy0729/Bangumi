/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 圣殿网格卡片样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, FRAME, FRAME_RADIUS, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  cover: {
    borderRadius: FRAME_RADIUS,
    overflow: 'hidden'
  },
  shade: {
    position: 'absolute',
    zIndex: 100,
    left: 0,
    right: 0,
    bottom: 0,
    height: 48 + FRAME
  },
  owner: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 101,
    left: FRAME + SPACE.row,
    right: FRAME + SPACE.row,
    bottom: FRAME + SPACE.row,
    gap: SPACE.inline
  },
  name: { color: '#ffffff', flex: 1 },
  progress: { marginTop: SPACE.inline, marginHorizontal: SPACE.micro },
  title: { marginTop: SPACE.micro, alignItems: 'center' },
  extra: {
    marginTop: SPACE.micro,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  }
}))
