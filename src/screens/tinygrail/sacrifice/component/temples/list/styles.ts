/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:16:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 圣殿三列网格样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  temples: {
    ...flexStyle({ wrap: 'wrap', align: 'stretch' }),
    columnGap: SPACE.row,
    rowGap: SPACE.block,
    paddingTop: SPACE.block
  },
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
