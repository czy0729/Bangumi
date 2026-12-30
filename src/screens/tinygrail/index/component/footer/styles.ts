/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:12:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-03-06 19:06:37
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const color = _.select(_.colorTinygrailText, _.colorTinygrailIcon)
  return {
    touch: {
      paddingTop: _.xs,
      paddingHorizontal: _.xs,
      paddingBottom: _.md,
      borderRadius: _.radiusXs,
      overflow: 'hidden'
    },
    text: { color, opacity: 0.72 },
    split: {
      color,
      opacity: 0.72,
      paddingTop: _.xs,
      paddingBottom: _.md
    }
  }
})
