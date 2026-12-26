/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:31:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:40:00
 */
import { flexStyle } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { COLOR_SECONDARY, RADIUS, SPACE } from '@tinygrail/ui'
import { ITEM_ART_WIDTH } from '../../ds'

export const memoStyles = _.memoStyles(() => {
  const descLineHeight = computedLineHeight(12, 18)
  const nameLineHeight = computedLineHeight(18, 22)
  const bodyHeight = 24 + SPACE.row + 28 + SPACE.row + descLineHeight * 2

  return {
    touch: {
      paddingHorizontal: SPACE.page,
      paddingTop: SPACE.page,
      paddingBottom: SPACE.block
    },
    main: {
      ...flexStyle({ align: 'center' }),
      gap: SPACE.block
    },
    artBox: {
      ...flexStyle({ justify: 'center' }),
      width: ITEM_ART_WIDTH,
      height: bodyHeight,
      flexShrink: 0,
      borderRadius: RADIUS.lg,
      borderWidth: 1
    },
    fill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      borderRadius: RADIUS.lg
    },
    sparkle: {
      position: 'absolute',
      top: SPACE.row,
      left: SPACE.row
    },
    image: {
      backgroundColor: 'transparent'
    },
    body: {
      ...flexStyle({ direction: 'column', justify: 'center', align: 'start' }),
      flex: 1,
      minWidth: 0,
      height: bodyHeight,
      gap: SPACE.row
    },
    tagRow: {
      ...flexStyle({ justify: 'between' }),
      width: '100%',
      height: 24,
      flexShrink: 0,
      gap: SPACE.row
    },
    tagBox: {
      ...flexStyle({ justify: 'center' }),
      height: 20,
      flexShrink: 0
    },
    countBox: {
      ...flexStyle({ justify: 'center' }),
      height: 20,
      flexShrink: 0
    },
    countText: {
      lineHeight: 14,
      fontVariant: ['tabular-nums']
    },
    tagLabel: {
      lineHeight: 14
    },
    nameRow: {
      ...flexStyle({ justify: 'between' }),
      width: '100%',
      height: 28,
      flexShrink: 0,
      gap: SPACE.row
    },
    name: {
      flexShrink: 1,
      lineHeight: nameLineHeight,
      color: _.colorTinygrailPlain
    },
    chevron: {
      flexShrink: 0
    },
    desc: {
      width: '100%',
      flexShrink: 0,
      height: descLineHeight * 2,
      lineHeight: descLineHeight,
      color: _.select(...COLOR_SECONDARY)
    },
    costBox: {
      ...flexStyle({ align: 'center' }),
      marginTop: SPACE.block,
      paddingHorizontal: SPACE.row,
      paddingVertical: SPACE.inline + 2,
      borderRadius: RADIUS.sm,
      gap: SPACE.row
    },
    diamond: {
      width: 6,
      height: 6,
      flexShrink: 0,
      transform: [{ rotate: '45deg' }]
    },
    costLabel: {
      flexShrink: 0,
      color: _.select(...COLOR_SECONDARY)
    },
    costText: {
      flex: 1,
      minWidth: 0,
      color: _.colorTinygrailPlain,
      fontVariant: ['tabular-nums']
    }
  }
})
