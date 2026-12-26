/*
 * @Author: czy0729
 * @Date: 2025-05-03 16:04:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:10:00
 */
import { _ } from '@stores'
import { COLOR_CARD, PAGE_BG, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  return {
    wrap: {
      alignItems: 'stretch'
    },
    tabAction: {
      position: 'absolute',
      top: 0,
      right: inset,
      bottom: 0,
      justifyContent: 'center',
      zIndex: 1
    },
    modal: {
      flex: 1,
      width: '100%',
      backgroundColor: _.select(...PAGE_BG)
    },
    screen: {
      flex: 1
    },
    body: {
      flex: 1,
      backgroundColor: _.select(...PAGE_BG)
    },
    footer: {
      backgroundColor: _.select(...COLOR_CARD)
    }
  }
})
