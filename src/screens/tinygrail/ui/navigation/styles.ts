/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 全屏功能切换导航样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  nav: {
    alignSelf: 'center',
    width: '100%',
    minHeight: _.window.height < 720 ? 48 : 54,
    paddingHorizontal: _.window.width < 360 ? SPACE.block : SPACE.page
  },
  back: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    width: CONTROL.touch,
    height: CONTROL.touch
  },
  fill: { flex: 1 }
}))
