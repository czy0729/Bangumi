/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:59:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_BADGE, COLOR_SECONDARY, FRAME_RADIUS, SPACE } from '@tinygrail/ui'
import { GRID_SELECTION_EXTEND } from '../ds'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    position: 'relative'
  },
  dimmed: {
    opacity: 0.25
  },
  content: {
    zIndex: 1
  },
  selection: {
    position: 'absolute',
    top: -GRID_SELECTION_EXTEND,
    left: -GRID_SELECTION_EXTEND,
    right: -GRID_SELECTION_EXTEND,
    bottom: -GRID_SELECTION_EXTEND,
    zIndex: 0,
    borderWidth: 1,
    borderRadius: FRAME_RADIUS + GRID_SELECTION_EXTEND
  },
  selectedBid: {
    backgroundColor: _.colorDepthBid,
    borderColor: _.colorBid
  },
  selectedAsk: {
    backgroundColor: _.colorDepthAsk,
    borderColor: _.colorAsk
  },
  titleRow: {
    ...flexStyle({ justify: 'center', align: 'center' }),
    width: '100%',
    paddingHorizontal: SPACE.inline,
    gap: SPACE.inline
  },
  name: {
    flexShrink: 1,
    minWidth: 0,
    color: _.colorTinygrailPlain
  },
  row: {
    ...flexStyle({ align: 'center' }),
    gap: SPACE.row,
    paddingHorizontal: SPACE.inline,
    paddingVertical: SPACE.row,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: FRAME_RADIUS + GRID_SELECTION_EXTEND
  },
  rowSelectedBid: {
    backgroundColor: _.colorDepthBid,
    borderColor: _.colorBid
  },
  rowSelectedAsk: {
    backgroundColor: _.colorDepthAsk,
    borderColor: _.colorAsk
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: SPACE.micro
  },
  rowMain: {
    ...flexStyle({ align: 'center' }),
    minWidth: 0
  },
  rowLevel: {
    marginRight: SPACE.inline
  },
  rowName: {
    flexShrink: 1,
    minWidth: 0,
    color: _.colorTinygrailPlain
  },
  rowMetaLine: {
    ...flexStyle({ align: 'center' }),
    gap: SPACE.row
  },
  rowPrice: {
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums']
  },
  rowDividendGroup: {
    ...flexStyle({ align: 'center' }),
    gap: SPACE.inline
  },
  rowDividend: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  rowStock: {
    color: _.select(...COLOR_BADGE.share.color),
    fontVariant: ['tabular-nums']
  },
  rowStarForce: {
    color: _.select(...COLOR_ACCENT),
    fontVariant: ['tabular-nums']
  }
}))
