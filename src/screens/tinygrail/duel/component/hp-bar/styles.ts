/*
 * @Author: czy0729
 * @Date: 2026-12-20 04:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 血条样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    position: 'relative'
  },
  track: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: _.colorTinygrailBorder
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden'
  },
  gloss: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.22)'
  },
  lowRing: {
    position: 'absolute',
    top: -1,
    right: -1,
    bottom: -1,
    left: -1,
    borderWidth: 1,
    borderColor: _.colorAsk
  }
}))
