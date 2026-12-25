/*
 * @Author: czy0729
 * @Date: 2025-07-17 17:58:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 09:50:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COLOR_CARD,
  COLOR_LINE,
  COLOR_SECONDARY,
  COLOR_WASH,
  RADIUS,
  SPACE
} from '@tinygrail/ui'
import { STEP_BUTTON_SIZE, WEEK_TRACK_HEIGHT, WEEK_TRACK_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => ({
  toolBar: {
    ...flexStyle({ justify: 'center', align: 'center' }),
    paddingVertical: SPACE.row,
    gap: SPACE.row
  },
  stepBtn: {
    ...flexStyle({ justify: 'center' }),
    width: STEP_BUTTON_SIZE,
    height: STEP_BUTTON_SIZE,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE),
    backgroundColor: _.select(...COLOR_CARD)
  },
  stepBtnDisabled: {
    opacity: 0.36
  },
  iconColor: {
    color: _.select(...COLOR_SECONDARY)
  },
  weekTrack: {
    ...flexStyle({ justify: 'center' }),
    width: WEEK_TRACK_WIDTH,
    height: WEEK_TRACK_HEIGHT,
    paddingHorizontal: SPACE.block,
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.sm
  }
}))
