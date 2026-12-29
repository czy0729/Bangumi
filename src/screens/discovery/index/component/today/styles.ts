/*
 * @Author: czy0729
 * @Date: 2022-09-10 08:06:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { colorSub } from '@styles'
import { COVER_HEIGHT, COVER_WIDTH } from '../cover/today/ds'
import { INSET, STEP } from './utils'

export const TIME_SIZE = 11
const LINE_HEIGHT = 3
const LINE_GAP = 6
const BUTTON_HEIGHT = 44

export const memoStyles = _.memoStyles(() => {
  const paddingTop = _.md + 4
  const fontSize = TIME_SIZE + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const lineHeight = computedLineHeight(TIME_SIZE)
  const leading = Math.max(0, lineHeight - fontSize)
  const marginTop = Math.max(0, LINE_GAP - leading / 2)
  const trackHeight = marginTop + LINE_HEIGHT + LINE_GAP
  const trackColor = _.select('#e4e4ec', _.deep('#292929', '#474747'))

  return {
    container: {
      minHeight: COVER_HEIGHT + trackHeight + lineHeight + paddingTop + _.xs,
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
    time: {
      color: colorSub
    },
    line: {
      alignSelf: 'stretch',
      height: LINE_HEIGHT,
      marginTop,
      marginBottom: LINE_GAP,
      backgroundColor: trackColor
    },
    now: {
      position: 'absolute',
      top: lineHeight + marginTop + LINE_HEIGHT / 2 - 4,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: trackColor
    },
    before: {
      left: -4
    },
    after: {
      right: -4
    },
    lineStart: {
      marginLeft: (STEP - COVER_WIDTH) / 2,
      borderTopLeftRadius: 2,
      borderBottomLeftRadius: 2
    },
    lineEnd: {
      marginRight: (STEP - COVER_WIDTH) / 2,
      borderTopRightRadius: 2,
      borderBottomRightRadius: 2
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
