/*
 * @Author: czy0729
 * @Date: 2022-11-07 18:45:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-04-06 19:25:14
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { ICON } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { width, marginLeft } = _.grid(3)

  return {
    item: {
      width,
      marginVertical: _.sm,
      marginLeft
    },
    btn: {
      ...flexStyle({ justify: 'center' }),
      width: ICON.xs,
      height: ICON.xs
    },
    btnIcon: { color: _.colorTinygrailIcon }
  }
})
