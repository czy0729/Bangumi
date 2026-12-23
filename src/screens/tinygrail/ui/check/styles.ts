/*
 * @Author: czy0729
 * @Date: 2026-12-23 18:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 批量选择勾选记号样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_SECONDARY, RADIUS } from '../theme'
import { CHECK } from './ds'

export const memoStyles = _.memoStyles(() => ({
  check: {
    ...flexStyle({ justify: 'center' }),
    width: CHECK.size,
    height: CHECK.size,
    backgroundColor: _.colorTinygrailContainer,
    borderWidth: 1.5,
    borderColor: _.select(...COLOR_SECONDARY),
    borderRadius: RADIUS.pill
  },
  checked: {
    backgroundColor: _.colorTinygrailPrimary,
    borderColor: _.colorTinygrailPrimary
  }
}))
