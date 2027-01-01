/*
 * @Author: czy0729
 * @Date: 2022-09-10 07:19:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-10 06:58:04
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    paddingHorizontal: _.windSm,
    marginTop: _.md,
    columnGap: _.xs
  },
  compact: {
    letterSpacing: -0.1
  }
}))
