/*
 * @Author: czy0729
 * @Date: 2022-09-09 21:51:07
 * @Last Modified by:   czy0729
 * @Last Modified time: 2022-09-09 21:51:07
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  contentContainerStyle: {
    paddingTop: _.md,
    paddingRight: _.windSm - _.md,
    paddingLeft: _.windSm
  }
}))
