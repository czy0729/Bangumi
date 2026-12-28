/*
 * @Author: czy0729
 * @Date: 2022-09-10 08:06:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { COVER_HEIGHT } from '../cover/today/ds'
import { INSET, STEP } from './utils'

export const TIME_SIZE = 11
const TRACK_HEIGHT = 12
const BUTTON_HEIGHT = 44

export const memoStyles = _.memoStyles(() => {
  const paddingTop = _.md + 4

  return {
    container: {
      minHeight: COVER_HEIGHT + TRACK_HEIGHT + computedLineHeight(TIME_SIZE) + paddingTop + _.xs,
      paddingTop,
      paddingBottom: _.xs
    },
    content: {
      paddingHorizontal: INSET
    },
    item: {
      width: STEP,
      alignItems: 'center'
    },
    track: {
      alignSelf: 'stretch',
      height: TRACK_HEIGHT,
      justifyContent: 'center',
      alignItems: 'center'
    },
    line: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: _.select(_.colorBorder, _._colorBorder)
    },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: _.colorIcon
    },
    now: {
      position: 'absolute',
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: _.colorMain
    },
    before: {
      left: -4
    },
    after: {
      right: -4
    },
    floating: {
      position: 'absolute',
      bottom: _.xs + (COVER_HEIGHT - BUTTON_HEIGHT) / 2
    },
    button: {
      minWidth: 52,
      height: BUTTON_HEIGHT,
      justifyContent: 'center'
    },
    left: {
      left: _.sm
    },
    right: {
      right: _.sm
    },
    pill: {
      paddingHorizontal: _.sm,
      paddingVertical: 6,
      borderRadius: _.radiusLg,
      backgroundColor: _.select(_.colorPlain, _._colorPlain),
      borderWidth: _.hairlineWidth,
      borderColor: _.select(_.colorBorder, _._colorBorder)
    }
  }
})
