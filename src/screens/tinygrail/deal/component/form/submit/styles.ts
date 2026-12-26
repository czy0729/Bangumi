/*
 * @Author: czy0729
 * @Date: 2024-12-28 11:46:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { CONTROL, RADIUS, SPACE } from '@tinygrail/ui'
import { cutStyles } from '../../../styles'

export const memoStyles = _.memoStyles(() => ({
  ...cutStyles(CONTROL.touch),
  group: {
    height: CONTROL.touch,
    borderRadius: RADIUS.md,
    overflow: 'hidden'
  },
  btn: {
    height: CONTROL.touch,
    borderRadius: 0
  },
  ice: {
    ...flexStyle({ justify: 'center' }),
    width: CONTROL.touch + SPACE.row,
    paddingLeft: SPACE.row,
    height: CONTROL.touch
  },
  bid: { backgroundColor: _.colorDepthBid },
  ask: { backgroundColor: _.colorDepthAsk },
  bidSeam: { borderLeftColor: _.colorBid },
  askSeam: { borderLeftColor: _.colorAsk }
}))
