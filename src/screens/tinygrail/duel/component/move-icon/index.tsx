/*
 * @Author: czy0729
 * @Date: 2026-12-20 03:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 招式图标
 */
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { getMoveColor } from '../../utils'

import type { Props } from './types'

/** 出售/融资/充能/保留 自绘图标 */
function MoveIcon({ move, size = 14, color }: Props) {
  const fill = color || getMoveColor(move)

  if (move === 0) {
    return (
      <Svg width={size} height={size} viewBox='0 0 24 24' fill='none'>
        <Path d='M20 4 15 5.1 7.1 13 11 16.9 18.9 9 20 4Z' fill={fill} />
        <Path d='M5.2 11.5 12.5 18.8' stroke={fill} strokeWidth={2.2} strokeLinecap='round' />
        <Path d='M6.8 17.2 4 20' stroke={fill} strokeWidth={2.6} strokeLinecap='round' />
      </Svg>
    )
  }

  if (move === 1) {
    return (
      <Svg width={size} height={size} viewBox='0 0 24 24' fill='none'>
        <Circle cx={12} cy={12} r={8.8} fill={fill} />
        <Path d='M12 6.4 15.6 12 12 17.6 8.4 12 12 6.4Z' fill='#FFFFFF' />
        <Circle cx={12} cy={12} r={1.9} fill={fill} />
      </Svg>
    )
  }

  if (move === 2) {
    return (
      <Svg width={size} height={size} viewBox='0 0 24 24' fill='none'>
        <Path d='M13.2 2 4.5 13.4H10.6L9.2 22 19.5 10.1H13.2L13.2 2Z' fill={fill} />
      </Svg>
    )
  }

  return (
    <Svg width={size} height={size} viewBox='0 0 24 24' fill='none'>
      <Path d='M7 4H17V20L12 16.4 7 20V4Z' fill={fill} />
      <Rect x={10.5} y={8} width={3} height={5.4} rx={1.2} fill='#FFFFFF' />
    </Svg>
  )
}

export default observer(MoveIcon)
