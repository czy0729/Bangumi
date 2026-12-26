/*
 * @Author: czy0729
 * @Date: 2024-12-28 11:12:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { _ } from '@stores'
import { CONTROL, SPACE } from '@tinygrail/ui'

export const styles = _.create({
  max: {
    width: CONTROL.touch,
    height: CONTROL.touch,
    alignItems: 'center',
    justifyContent: 'center'
  },
  range: {
    marginRight: CONTROL.touch,
    paddingHorizontal: SPACE.row
  },
  total: {
    gap: SPACE.inline,
    minHeight: CONTROL.touch
  }
})
