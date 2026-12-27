/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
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
import { posterSize, VS_WIDTH } from '../fighter/styles'

export const memoStyles = _.memoStyles(() => ({
  content: { ...pageStyles().section, paddingBottom: _.bottom },
  stage: {
    ...flexStyle({ align: 'start', justify: 'center' }),
    paddingTop: _.window.height < 720 ? SPACE.row : SPACE.wide
  },
  versus: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    width: VS_WIDTH,
    height: posterSize().height
  },
  slash: {
    position: 'absolute',
    width: 3,
    height: 84,
    borderRadius: SPACE.micro,
    backgroundColor: _.colorTinygrailText,
    opacity: 0.32,
    transform: [{ rotate: '24deg' }]
  },
  vs: { letterSpacing: -1.5, transform: [{ skewX: '-12deg' }] },
  match: {
    ...cardStyle(),
    marginTop: SPACE.page,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    paddingHorizontal: SPACE.block,
    paddingTop: SPACE.page,
    paddingBottom: SPACE.block
  },
  price: { marginTop: SPACE.inline, marginBottom: SPACE.block, fontVariant: ['tabular-nums'] },
  disabled: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.field,
    borderRadius: RADIUS.md,
    backgroundColor: _.select(...COLOR_WASH)
  },
  practice: {
    ...flexStyle({ justify: 'center', wrap: 'wrap' }),
    marginTop: SPACE.block,
    minHeight: CONTROL.field,
    borderRadius: RADIUS.md,
    backgroundColor: _.select(...COLOR_WASH),
    gap: SPACE.row
  },
  row: { ...flexStyle({ justify: 'between' }), minHeight: CONTROL.touch },
  dock: {
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE),
    backgroundColor: _.select(...COLOR_CARD)
  },
  nav: { ...flexStyle({ justify: 'center' }), flex: 1, minHeight: CONTROL.hero }
}))
