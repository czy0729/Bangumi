/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:05:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 10:00:00
 */
import { _ } from '@stores'
import { CONTROL, RADIUS } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  btn: { width: CONTROL.regular, height: CONTROL.touch },
  auth: {
    width: 52,
    height: CONTROL.small,
    backgroundColor: _.select(_.colorTinygrailBg, _.colorTinygrailBorder),
    borderRadius: RADIUS.sm
  },
  text: { color: _.colorTinygrailPlain, ..._.fontSize13 }
}))
