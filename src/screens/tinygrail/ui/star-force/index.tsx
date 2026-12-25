/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:40:00
 *
 * 星之力图标 (双四角星芒, 用于标识星之力数值)
 */
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import {
  DEFAULT_STAR_FORCE_SIZE,
  MAIN_STAR_PATH,
  SIDE_STAR_PATH,
  STAR_FACET_PATH,
  STAR_FORCE_COLORS
} from './ds'

import type { Props } from './types'

function StarForce({ style, size = DEFAULT_STAR_FORCE_SIZE }: Props) {
  const edge = _.isDark ? STAR_FORCE_COLORS.edgeDark : STAR_FORCE_COLORS.edgeLight

  return (
    <Svg
      style={stl({ flexShrink: 0 }, style)}
      width={size}
      height={size}
      viewBox='0 0 24 24'
      accessibilityLabel='星之力'
    >
      <Path
        d={MAIN_STAR_PATH}
        fill={STAR_FORCE_COLORS.fill}
        stroke={edge}
        strokeWidth={1.4}
        strokeLinejoin='round'
      />
      <Path d={STAR_FACET_PATH} fill={STAR_FORCE_COLORS.light} />
      <Path
        d={SIDE_STAR_PATH}
        fill={STAR_FORCE_COLORS.fill}
        stroke={edge}
        strokeWidth={1.4}
        strokeLinejoin='round'
      />
    </Svg>
  )
}

export default observer(StarForce)
