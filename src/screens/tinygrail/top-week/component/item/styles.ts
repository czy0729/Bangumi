/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:40:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COLOR_SECONDARY,
  COVER_SHADE_TEXT,
  FRAME_RADIUS,
  SPACE,
  quoteStyles
} from '@tinygrail/ui'
import { ITEM_PADDING, NAME_ROW_HEIGHT, STATUS_ROW_HEIGHT } from './ds'

export const memoStyles = _.memoStyles(() => {
  const quote = quoteStyles()
  return {
    item: {
      paddingVertical: ITEM_PADDING,
      paddingHorizontal: ITEM_PADDING
    },
    cover: {
      marginBottom: SPACE.inline,
      borderRadius: FRAME_RADIUS,
      overflow: 'hidden'
    },
    shade: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0
    },
    shadeTextWrap: {
      ...flexStyle({ justify: 'center' }),
      position: 'absolute',
      left: SPACE.inline,
      right: SPACE.inline,
      bottom: SPACE.inline
    },
    shadeText: {
      color: COVER_SHADE_TEXT,
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    info: {
      width: '100%',
      alignItems: 'center'
    },
    nameTouch: {
      minHeight: NAME_ROW_HEIGHT
    },
    nameLine: {
      ...flexStyle({ justify: 'center' }),
      minHeight: NAME_ROW_HEIGHT,
      gap: SPACE.inline
    },
    name: {
      flexShrink: 1,
      minWidth: 0
    },
    level: {
      flexShrink: 0
    },
    badgeLine: {
      ...flexStyle({ justify: 'center', wrap: 'wrap', align: 'center' }),
      marginTop: SPACE.micro,
      columnGap: SPACE.inline,
      rowGap: SPACE.inline
    },
    upBadge: {
      color: quote.success.color,
      backgroundColor: quote.success.backgroundColor
    },
    downBadge: {
      color: quote.danger.color,
      backgroundColor: quote.danger.backgroundColor
    },
    statusRow: {
      ...flexStyle({ justify: 'center' }),
      height: STATUS_ROW_HEIGHT
    },
    fallbackText: {
      color: _.select(...COLOR_SECONDARY)
    }
  }
})