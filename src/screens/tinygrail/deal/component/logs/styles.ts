/*
 * @Author: czy0729
 * @Date: 2022-11-08 20:39:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { CONTROL, SPACE } from '@tinygrail/ui'

export const styles = _.create({
  cancelAll: {
    marginLeft: 'auto',
    paddingLeft: SPACE.row,
    paddingVertical: SPACE.inline
  },
  row: {
    minHeight: CONTROL.chip
  },
  price: {
    gap: SPACE.inline
  },
  cancel: {
    ...flexStyle({ justify: 'end' }),
    width: CONTROL.chip,
    height: CONTROL.chip
  }
})
