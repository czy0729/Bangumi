/*
 * @Author: czy0729
 * @Date: 2022-11-11 19:48:26
 * @Last Modified by:   czy0729
 * @Last Modified time: 2022-11-11 19:48:26
 */
import { _ } from '@stores'

export const styles = _.create({
  more: {
    paddingHorizontal: 0
  }
})

export const memoStyles = _.memoStyles(() => ({
  baseFont: {
    ..._.baseFontStyle.md,
    color: _.colorDesc
  }
}))
