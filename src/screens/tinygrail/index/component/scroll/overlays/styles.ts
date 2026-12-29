/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景叠加层样式
 */
import { _ } from '@stores'
import { pageStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  return {
    sceneTrack: {
      ...section,
      position: 'absolute',
      top: 0,
      paddingTop: 0,
      height: '100%',
      width: _.window.width < 600 ? '100%' : 600
    }
  }
})
