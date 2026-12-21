/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:59:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 献祭滑块布局
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  between: { ...flexStyle({ justify: 'between', align: 'start', wrap: 'wrap' }), gap: SPACE.inline },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  link: {
    ...flexStyle({ justify: 'end', align: 'start' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch
  }
}))
