/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { TOOL_ICON_ADJUST, TOOL_ICONS } from './ds'

import type { ToolIconProps } from './types'

function ToolIcon({ name, active }: ToolIconProps) {
  const size = 20 + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const color = active ? _.colorMain : _.colorSub
  const filled = name === 'icon-more-grid'
  const adjust = TOOL_ICON_ADJUST[name] ?? { scale: 1 }
  const frame = 20 / adjust.scale
  const inset = 10 / adjust.scale
  const viewBox = `${(adjust.x ?? 10) - inset} ${(adjust.y ?? 10) - inset} ${frame} ${frame}`
  return (
    <Svg width={size} height={size} viewBox={viewBox}>
      <Path
        d={TOOL_ICONS[name]}
        fill={filled ? color : 'none'}
        stroke={filled ? 'none' : color}
        strokeWidth={(name === 'icon-bold' ? 2.3 : 1.8) / adjust.scale}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </Svg>
  )
}

export default observer(ToolIcon)
