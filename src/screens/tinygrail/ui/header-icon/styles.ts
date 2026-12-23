/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 页头图标按钮样式
 */
import { flexStyle } from '@components'
import { HEADER_ICON } from '../theme'

export const styles = {
  button: {
    ...flexStyle({ justify: 'center' }),
    height: HEADER_ICON.touchHeight,
    paddingHorizontal: HEADER_ICON.paddingHorizontal
  },
  last: {
    marginRight: HEADER_ICON.trailingGap
  }
}
