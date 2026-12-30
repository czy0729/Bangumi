/*
 * @Author: czy0729
 * @Date: 2022-11-07 14:24:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:45:14
 *
 * 小圣杯首页菜单项样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { ANDROID } from '@constants'
import {
  COLOR_CARD,
  COLOR_MENU_CARD,
  COLOR_MENU_SHADOW,
  CONTROL,
  SPACE,
  cardStyle
} from '@tinygrail/ui'

export function menuCardStyle() {
  return {
    ...cardStyle(),
    shadowColor: _.select(...COLOR_MENU_SHADOW),
    shadowOpacity: _.select(0.08, 0),
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: _.select(1, 0)
  }
}

export const memoStyles = _.memoStyles(() => {
  const cell = {
    ...flexStyle({ justify: 'center' }),
    gap: SPACE.inline,
    minHeight: CONTROL.touch
  }
  return {
    trade: cell,
    holding: { ...cell, gap: SPACE.micro },
    discover: {
      ...menuCardStyle(),
      flexBasis: '46%',
      flexGrow: 1,
      minWidth: 0,
      minHeight: _.window.height < 720 ? CONTROL.touch : CONTROL.hero,
      justifyContent: 'center',
      paddingHorizontal: SPACE.block,
      backgroundColor: ANDROID && !_.isDark ? COLOR_CARD[0] : _.select(...COLOR_MENU_CARD)
    },
    label: { color: _.colorTinygrailPlain, backgroundColor: 'transparent' },
    watermark: {
      justifyContent: 'center',
      position: 'absolute',
      top: 0,
      right: -SPACE.inline,
      bottom: 0,
      opacity: _.select(0.08, 0.1)
    }
  }
})
