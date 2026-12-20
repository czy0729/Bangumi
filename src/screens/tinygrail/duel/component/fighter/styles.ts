/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 大厅角色封面样式
 */
import { _ } from '@stores'
import { getDuelLinkColor } from '../../ds'

export const memoStyles = _.memoStyles(() => {
  const width = Math.min(144, (_.window.width - 2 * _.wind - 72) / 2)
  return {
    wrap: { flex: 1, maxWidth: 164, alignItems: 'center' },
    poster: {
      width,
      height: Math.round(width * 1.32),
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: _.colorTinygrailContainer
    },
    unknown: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
    diamond: {
      position: 'absolute',
      width: 64,
      height: 64,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: _.colorTinygrailText,
      opacity: 0.22,
      transform: [{ rotate: '45deg' }]
    },
    question: { opacity: 0.75 },
    level: {
      position: 'absolute',
      left: 7,
      bottom: 7,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: _.colorTinygrailContainer
    },
    name: { maxWidth: '100%', marginTop: 12, lineHeight: 22 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 26 },
    change: { color: getDuelLinkColor() }
  }
})
