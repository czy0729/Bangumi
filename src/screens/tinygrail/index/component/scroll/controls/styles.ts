/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页动画开关样式
 */
import { _ } from '@stores'
import { CONTROL, SPACE } from '@tinygrail/ui'
import { RAILWAY_HEIGHT } from '../sakura/styles'

export const memoStyles = _.memoStyles(() => ({
  controls: {
    position: 'absolute',
    right: _.window.width < 360 ? SPACE.inline : SPACE.block,
    bottom: SPACE.wide + SPACE.row,
    zIndex: 1
  },
  railway: { marginBottom: RAILWAY_HEIGHT },
  toggle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: _.window.width < 380 ? CONTROL.small : CONTROL.regular,
    height: CONTROL.regular,
    opacity: 0.42
  }
}))
