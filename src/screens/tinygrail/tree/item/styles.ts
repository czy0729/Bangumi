/*
 * @Author: czy0729
 * @Date: 2022-11-11 01:45:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析头像定位
 */
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_WASH, RADIUS } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  portrait: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.sm
  },
  initial: { color: _.select(...COLOR_ACCENT) }
}))
