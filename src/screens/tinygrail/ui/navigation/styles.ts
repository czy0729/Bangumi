/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:30:00
 *
 * 全屏功能切换导航样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  const backInset = SPACE.inline + SPACE.micro
  return {
    nav: {
      alignSelf: 'center',
      width: '100%',
      minHeight: _.window.height < 720 ? 48 : 54,
      paddingHorizontal: inset
    },
    back: {
      ...flexStyle({ justify: 'center' }),
      width: 36,
      height: 36,
      marginLeft: backInset - inset
    },
    fill: { flex: 1 }
  }
})
