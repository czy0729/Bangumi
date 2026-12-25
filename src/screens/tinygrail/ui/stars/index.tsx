/*
 * @Author: czy0729
 * @Date: 2021-03-07 20:26:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 */
import Svg, { G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { MORE_PATH, SYMBOLS } from './ds'

import type { Props } from './types'

function Stars({ style, value = 0, size = 11, width }: Props) {
  let remaining = Math.floor(Number(value))
  if (!Number.isFinite(remaining) || remaining < 1) return null

  const symbols: (typeof SYMBOLS)[number][] = []
  for (const symbol of SYMBOLS) {
    const count = Math.floor(remaining / symbol.unit)
    remaining %= symbol.unit
    for (let i = 0; i < count; i++) symbols.push(symbol)
  }

  let limit = symbols.length
  if (width != null && Number.isFinite(width)) {
    limit = Math.floor(width / size)
  }
  const truncated = limit < 1
  const overflow = truncated || symbols.length > limit
  const visible = truncated ? [] : overflow ? symbols.slice(0, limit - 1) : symbols
  const slots = visible.length + (overflow ? 1 : 0)
  const edge = _.isDark ? '#ffcf7e' : '#aa6823'
  return (
    <Svg
      style={stl({ flexShrink: 0 }, style)}
      width={size * slots}
      height={size}
      viewBox={`0 0 ${24 * slots} 24`}
      accessibilityLabel={`${value} 星`}
    >
      {visible.map(({ unit, outline, light, jewel, color, fit }, index) => (
        <G key={`${unit}-${index}`} transform={`translate(${index * 24} 0) ${fit}`}>
          <Path
            d={outline}
            fill='#f9bc4a'
            stroke={edge}
            strokeWidth={1.35}
            strokeLinejoin='round'
          />
          <Path d={light} fill='#fff4bd' />
          <Path d={jewel} fill={color} />
        </G>
      ))}
      {overflow && (
        <G transform={`translate(${visible.length * 24} 0)`}>
          <Path
            d={MORE_PATH}
            fill='#f9bc4a'
            stroke={edge}
            strokeWidth={1.35}
            strokeLinejoin='round'
          />
        </G>
      )}
    </Svg>
  )
}

export default observer(Stars)
