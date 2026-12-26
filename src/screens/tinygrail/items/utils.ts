/*
 * @Author: czy0729
 * @Date: 2026-12-26 18:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:00:00
 *
 * 我的道具展示工具函数
 */
import { _ } from '@stores'
import { cardStyle, COLOR_SECTION, RADIUS, SPACE } from '@tinygrail/ui'
import { ITEM_META } from './ds'

/** 道具当前主题下的强调色 */
export function getItemAccent(name: string) {
  const key = ITEM_META[name]?.accent || 'jade'
  const [light, dark] = COLOR_SECTION[key]
  return _.select(light, dark)
}

/** 道具强调色派生的卡面样式 */
export function getAccentStyles(accent: string) {
  return {
    card: {
      ...cardStyle(),
      marginBottom: SPACE.block,
      borderWidth: 1,
      borderColor: `${accent}40`
    },
    gradientColors: [`${accent}2e`, `${accent}0d`, 'transparent'],
    artGradientColors: [`${accent}42`, `${accent}12`],
    artFrame: {
      borderColor: `${accent}59`
    },
    tagBox: {
      backgroundColor: `${accent}21`,
      borderRadius: RADIUS.xs,
      paddingHorizontal: SPACE.row
    },
    tagText: {
      color: accent
    },
    countBox: {
      backgroundColor: `${accent}21`,
      borderRadius: RADIUS.pill,
      paddingHorizontal: SPACE.row
    },
    costBox: {
      backgroundColor: `${accent}14`
    },
    diamond: {
      backgroundColor: accent
    },
    btnBg: {
      backgroundColor: `${accent}26`
    },
    btnText: {
      color: accent
    }
  }
}
