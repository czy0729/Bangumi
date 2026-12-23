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
import { COLOR_SECONDARY, FRAME, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  shade: {
    position: 'absolute',
    zIndex: 100,
    left: -FRAME,
    right: -FRAME,
    bottom: -FRAME,
    height: 48 + FRAME
  },
  owner: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 100,
    left: SPACE.row,
    right: SPACE.row,
    bottom: SPACE.row,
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
