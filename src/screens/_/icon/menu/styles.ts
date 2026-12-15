/*
 * @Author: czy0729
 * @Date: 2026-01-17 19:25:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 05:57:43
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const size = _.r(50)
  const compactSize = _.r(36)

  return {
    wrap: {
      width: size
    },
    wrapSm: {
      width: size - 4
    },
    icon: {
      width: size,
      height: size
    },
    iconSm: {
      width: size - 4,
      height: size - 4
    },
    iconBg: {
      paddingLeft: 1,
      backgroundColor: _.select(_.colorDesc, _._colorDarkModeLevel1)
    },
    inner: {
      position: 'absolute',
      zIndex: 1,
      top: size / 2 - 6,
      right: size / 2 - 10
    },
    iconCompact: {
      width: compactSize,
      height: compactSize
    },
    innerCompact: {
      position: 'absolute',
      zIndex: 1,
      top: compactSize / 2 - 6,
      right: compactSize / 2 - 10
    }
  }
})
