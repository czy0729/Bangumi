/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 对战大厅样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  cardStyle,
  COLOR_CARD,
  COLOR_LINE,
  COLOR_WASH,
  CONTROL,
  pageStyles,
  RADIUS,
  SPACE
} from '@tinygrail/ui'
import { duelLayout } from '../../styles'

export const memoStyles = _.memoStyles(() => ({
  content: {
    ...pageStyles().section,
    maxWidth: 480,
    paddingTop: SPACE.block,
    paddingBottom: SPACE.block,
    gap: SPACE.block
  },
  stage: flexStyle({ align: 'start', justify: 'center' }),
  versus: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    ...duelLayout().versus
  },
  slash: {
    position: 'absolute',
    width: 2,
    height: '46%',
    borderRadius: SPACE.micro,
    backgroundColor: _.colorTinygrailText,
    opacity: 0.32,
    transform: [{ rotate: '24deg' }]
  },
  vs: { letterSpacing: -1.5, transform: [{ skewX: '-12deg' }] },
  match: { ...cardStyle(), padding: SPACE.block, gap: SPACE.row },
  price: { fontVariant: ['tabular-nums'] },
  action: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.field,
    borderRadius: RADIUS.md,
    backgroundColor: _.select(...COLOR_WASH),
    gap: SPACE.row
  },
  row: {
    ...flexStyle({ justify: 'between' }),
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center'
  },
  dock: {
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE),
    backgroundColor: _.select(...COLOR_CARD)
  },
  nav: { ...flexStyle({ justify: 'center' }), flex: 1, minHeight: CONTROL.hero }
}))
