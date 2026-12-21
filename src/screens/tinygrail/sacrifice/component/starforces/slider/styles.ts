/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 通天塔灌注滑块样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  between: { ...flexStyle({ justify: 'between', wrap: 'wrap' }), gap: SPACE.inline },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
