/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  segment: {
    position: 'absolute',
    top: 0,
    right: _.wind - 10,
    marginTop: -36
  },
  segmentText: {
    letterSpacing: -0.4
  }
}))
