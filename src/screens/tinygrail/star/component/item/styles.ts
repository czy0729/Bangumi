/*
 * @Author: czy0729
 * @Date: 2022-11-09 07:07:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:50:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COVER_SHADE_TEXT,
  COLOR_SECONDARY,
  FRAME_RADIUS,
  SPACE
} from '@tinygrail/ui'
import { GRID_GAP } from '../../ds'
import {
  NAME_ROW_HEIGHT,
  RANK_ROW_HEIGHT,
  SHADE_HEIGHT,
  STARS_ROW_HEIGHT,
  STATUS_ROW_HEIGHT
} from './ds'

export const memoStyles = _.memoStyles(() => ({
  cell: {
    marginBottom: GRID_GAP
  },
  dimmed: {
    opacity: 0.25
  },
  cover: {
    marginBottom: SPACE.row,
    borderRadius: FRAME_RADIUS
  },
  shade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SHADE_HEIGHT
  },
  shadeInner: {
    ...flexStyle({ align: 'center', justify: 'center' }),
    height: SHADE_HEIGHT,
    paddingHorizontal: SPACE.inline,
    gap: SPACE.inline
  },
  shadeText: {
    flexShrink: 1,
    color: COVER_SHADE_TEXT,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  fallbackText: {
    color: _.select(...COLOR_SECONDARY)
  },
  info: {
    width: '100%',
    alignItems: 'center'
  },
  rankLine: {
    ...flexStyle({ align: 'center', justify: 'center' }),
    // 抵消 Rank 自带右外边距, 使视觉内容精确居中
    width: '100%',
    height: RANK_ROW_HEIGHT,
    paddingLeft: SPACE.inline
  },
  nameLine: {
    ...flexStyle({ align: 'center', justify: 'center' }),
    width: '100%',
    minHeight: NAME_ROW_HEIGHT,
    paddingHorizontal: SPACE.micro,
    gap: SPACE.inline
  },
  name: {
    flexShrink: 1,
    minWidth: 0
  },
  starsLine: {
    ...flexStyle({ align: 'center', justify: 'center' }),
    width: '100%',
    height: STARS_ROW_HEIGHT
  },
  statusLine: {
    ...flexStyle({ align: 'center', justify: 'center' }),
    width: '100%',
    height: STATUS_ROW_HEIGHT
  }
}))
