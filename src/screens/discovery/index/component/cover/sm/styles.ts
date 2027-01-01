/*
 * @Author: czy0729
 * @Date: 2022-09-09 22:34:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-15 20:55:26
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const width = Math.floor(_.windowSm.contentWidth * 0.34)

  return {
    item: {
      marginRight: _.md
    },
    cover: {
      width,
      height: Math.floor(width * 1.38)
    },
    desc: {
      position: 'absolute',
      zIndex: 4,
      right: _.sm,
      bottom: _.sm,
      left: _.sm,
      opacity: 0.92
    }
  }
})
