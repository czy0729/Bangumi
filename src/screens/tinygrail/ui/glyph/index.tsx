/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 小圣杯单色线框图标
 */
import { observer } from 'mobx-react'
import Svg, { Path } from 'react-native-svg'
import { _ } from '@stores'
import { HEADER_ICON } from '../theme'
import { OUTLINES } from './ds'

import type { Props } from './types'

function GrailGlyph({
  name,
  size = HEADER_ICON.size,
  color = _.colorTinygrailPlain,
  strokeWidth = 1.9
}: Props) {
  return (
    <Svg width={size} height={size} viewBox='0 0 24 24' pointerEvents='none'>
      <Path
        d={OUTLINES[name]}
        fill='none'
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin='round'
        strokeLinecap='round'
      />
    </Svg>
  )
}

export default observer(GrailGlyph)
