/*
 * @Author: czy0729
 * @Date: 2024-12-28 11:14:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

const SIGN_SIZE = 12

export const memoStyles = _.memoStyles(() => ({
  field: {
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.sm,
    overflow: 'hidden'
  },
  input: {
    height: CONTROL.small,
    paddingHorizontal: SPACE.row,
    backgroundColor: 'transparent'
  },
  inputText: {
    fontSize: 14
  },
  divider: {
    height: _.hairlineWidth,
    marginHorizontal: SPACE.row,
    backgroundColor: _.select(...COLOR_LINE)
  },
  unit: {
    width: CONTROL.small
  },
  step: {
    ...flexStyle({ justify: 'center' }),
    width: CONTROL.small,
    height: CONTROL.small
  },
  minus: {
    width: SIGN_SIZE,
    height: 1,
    backgroundColor: _.colorTinygrailPlain
  },
  plus: {
    position: 'absolute',
    top: (CONTROL.small - SIGN_SIZE) / 2,
    left: (CONTROL.small - 1) / 2,
    width: 1,
    height: SIGN_SIZE,
    backgroundColor: _.colorTinygrailPlain
  }
}))
