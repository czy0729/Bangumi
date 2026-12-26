/*
 * @Author: czy0729
 * @Date: 2025-05-03 16:16:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 05:35:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  return {
    wrap: {
      flex: 1
    },
    header: {
      paddingHorizontal: inset,
      paddingTop: SPACE.micro
    },
    columns: {
      ...flexStyle({ align: 'stretch' }),
      flex: 1,
      gap: SPACE.block,
      paddingHorizontal: inset
    },
    column: {
      flex: 1,
      minWidth: 0
    }
  }
})
