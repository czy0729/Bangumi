/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:16:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 圣殿三列网格样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, FRAME, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  temples: {
    ...flexStyle({ wrap: 'wrap', align: 'stretch' }),
    columnGap: SPACE.row,
    rowGap: SPACE.block,
    paddingTop: SPACE.block
  },
  portrait: { width: '100%', aspectRatio: 3 / 4 },
  image: { position: 'absolute', top: 0, left: 0 },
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
  extra: {
    marginTop: SPACE.micro,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
