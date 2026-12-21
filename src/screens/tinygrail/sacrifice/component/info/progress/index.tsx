/*
 * @Author: czy0729
 * @Date: 2025-05-31 21:48:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { useMemo } from 'react'
import { useWindowDimensions, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { useStore } from '@stores'
import { calculateFutureLevel, formatNumber, stl } from '@utils'
import { BAR } from '@tinygrail/ui/mark'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

const STEP = 8

function Progress() {
  const { $ } = useStore<Ctx>()
  const { width } = useWindowDimensions()
  const styles = memoStyles()
  const count = Math.ceil(width / STEP)
  const diamonds = useMemo(
    () => Array.from({ length: count }, (_, i) => `M${i * STEP + 2} 2l2 -2 2 2 -2 2Z`).join(''),
    [count]
  )

  const level = Number($.level || 1)
  const prev = level > 1 ? calculateFutureLevel(level - 1) : 0
  const next = calculateFutureLevel(level)

  const total = ($.chara.total || 0) + ($.valhallChara?.amount || 0)
  const currentDistance = Math.max(0, next - total)
  const percent = Math.max(0, Math.min(1, (total - prev) / (next - prev)))
  const track = styles.slot.backgroundColor
  const gold = styles.body.backgroundColor
  const tip = styles.tip.color
  const { color, opacity } = styles.diamond
  const facet = { fill: styles.facet.color, fillOpacity: styles.facet.opacity }

  return (
    <View style={styles.row}>
      <View style={styles.progress}>
        <Svg width={2} height={4}>
          <Path d={BAR.left} fill={track} />
        </Svg>
        <View style={styles.slot} />
        <Svg width={2} height={4}>
          <Path d={BAR.right} fill={track} />
        </Svg>
        {percent > 0 && (
          <View style={stl(styles.fill, { width: `${percent * 100}%` as const })}>
            <Svg width={2} height={4}>
              <Path d={BAR.left} fill={gold} />
              <Path d={BAR.leftFacet} {...facet} />
            </Svg>
            <LinearGradient
              style={styles.body}
              colors={[gold, tip]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
            >
              <Svg width='100%' height={4}>
                <Path d={diamonds} fill={color} fillOpacity={opacity} />
              </Svg>
              <Svg
                style={styles.glass}
                width='100%'
                height={4}
                viewBox='0 0 100 4'
                preserveAspectRatio='none'
              >
                <Path d={BAR.bodyFacet} {...facet} />
              </Svg>
            </LinearGradient>
            <Svg width={2} height={4}>
              <Path d={BAR.right} fill={tip} />
              <Path d={BAR.rightFacet} {...facet} />
            </Svg>
          </View>
        )}
      </View>
      <Text style={styles.caption} size={11}>
        升级还需 {formatNumber(currentDistance, 0)} 股
      </Text>
    </View>
  )
}

export default observer(Progress)
