/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 已注资身份微光底层: 跟随等级进度条色, 菱形格左深右浅渐隐, 列表行与卡片共用
 */
import { useId, useMemo, useState } from 'react'
import { View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { COLOR_FUND_BAR } from '../theme'
import { FUND_GLOW } from './ds'
import { styles } from './styles'

import type { ColorValue } from '@types'

function diamond(cx: number, cy: number, halfW: number, halfH: number) {
  return `M${cx} ${cy - halfH}L${cx + halfW} ${cy}L${cx} ${cy + halfH}L${cx - halfW} ${cy}Z`
}

function FundGlow({ color: propColor }: { color?: ColorValue }) {
  const gradientId = useId().replace(/:/g, '')
  const [size, setSize] = useState({ width: 0, height: 0 })
  const { width, height } = size
  const color = propColor ?? _.select(...COLOR_FUND_BAR)
  const darkIndex = _.isDark ? 1 : 0
  const washOpacity = FUND_GLOW.washOpacity[darkIndex]
  const fillOpacity = FUND_GLOW.fillOpacity[darkIndex]
  const strokeOpacity = FUND_GLOW.strokeOpacity[darkIndex]

  const { solid, outline } = useMemo(() => {
    const { halfWidth, halfHeight } = FUND_GLOW
    const rowStep = halfHeight
    const colStep = halfWidth * 2
    const rowCount = Math.ceil(height / rowStep) + 3
    const colCount = Math.ceil(width / colStep) + 2
    let solidD = ''
    let outlineD = ''
    for (let r = -1; r < rowCount; r++) {
      const cy = r * rowStep
      const offset = r % 2 ? halfWidth : 0
      for (let c = -1; c < colCount; c++) {
        const cx = c * colStep + offset
        const d = diamond(cx, cy, halfWidth, halfHeight)
        if ((c + r) % 2 === 0) solidD += d
        else outlineD += d
      }
    }
    return { solid: solidD, outline: outlineD }
  }, [height, width])

  return (
    <View
      style={styles.bg}
      pointerEvents='none'
      onLayout={event => {
        const { width: nextW, height: nextH } = event.nativeEvent.layout
        setSize(prev =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH }
        )
      }}
    >
      {width > 0 && height > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient
              id={`fgw${gradientId}`}
              x1={0}
              y1={0}
              x2={width}
              y2={0}
              gradientUnits='userSpaceOnUse'
            >
              <Stop offset='0' stopColor={color} stopOpacity={washOpacity * 0.75} />
              <Stop offset='0.3' stopColor={color} stopOpacity={washOpacity} />
              <Stop offset={FUND_GLOW.fadeEnd} stopColor={color} stopOpacity={0} />
            </LinearGradient>
            <LinearGradient
              id={`fgf${gradientId}`}
              x1={0}
              y1={0}
              x2={width}
              y2={0}
              gradientUnits='userSpaceOnUse'
            >
              <Stop offset='0' stopColor={color} stopOpacity={fillOpacity * 0.75} />
              <Stop offset='0.3' stopColor={color} stopOpacity={fillOpacity} />
              <Stop offset={FUND_GLOW.fadeEnd} stopColor={color} stopOpacity={0} />
            </LinearGradient>
            <LinearGradient
              id={`fgs${gradientId}`}
              x1={0}
              y1={0}
              x2={width}
              y2={0}
              gradientUnits='userSpaceOnUse'
            >
              <Stop offset='0' stopColor={color} stopOpacity={strokeOpacity * 0.75} />
              <Stop offset='0.3' stopColor={color} stopOpacity={strokeOpacity} />
              <Stop offset={FUND_GLOW.fadeEnd} stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={height} fill={`url(#fgw${gradientId})`} />
          <Path
            d={outline}
            fill='none'
            stroke={`url(#fgs${gradientId})`}
            strokeWidth={0.8}
          />
          <Path
            d={solid}
            fill={`url(#fgf${gradientId})`}
            stroke={`url(#fgs${gradientId})`}
            strokeWidth={0.8}
          />
        </Svg>
      )}
    </View>
  )
}

export default observer(FundGlow)
