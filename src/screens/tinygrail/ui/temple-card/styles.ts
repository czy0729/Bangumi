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
import { COLOR_SECONDARY, FRAME_RADIUS, SPACE } from '../theme'

const SHADE_HEIGHT = 48
const EXTEND = SPACE.block / 2

export const memoStyles = _.memoStyles(() => ({
  selection: {
    position: 'absolute',
    top: -EXTEND,
    left: -EXTEND,
    right: -EXTEND,
    bottom: -EXTEND,
    borderWidth: 1,
    borderRadius: FRAME_RADIUS + EXTEND
  },
  bid: { backgroundColor: _.colorDepthBid, borderColor: _.colorBid },
  ask: { backgroundColor: _.colorDepthAsk, borderColor: _.colorAsk },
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
    height: SHADE_HEIGHT
  },
  owner: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 101,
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
