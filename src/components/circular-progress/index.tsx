/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:40:00
 *
 * 圆环进度指示器 (SVG 双环: 底层轨道 + 上层进度弧, 中心显示整数百分比)
 *
 * 不确定态 (percent 非法): 空环 (四分之一弧) 匀速旋转, 不显示数字, 见 hooks.ts 的 useSpin。
 * showText=false: 确定态也只画进度弧, 不渲染中心百分比。
 * 确定态的进度弧分段过渡, 见 hooks.ts 的 useProgressTransition (中心数字随弧更新)。
 * autoHide: 未收到目标与走满 100% 并静止这两个阶段不渲染, 显隐由组件自管。
 * 旋转刻意用 RN 核心 Animated 而非 reanimated: 两端 (reanimated 3.6 / 4.5) API 一致且可原生驱动,
 * 避免为一次简单旋转引入版本差异判断。
 */
import { Animated, View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { Text } from '../text'
import { useProgressTransition, useSpin } from './hooks'
import { getCircularMetrics } from './utils'
import { TRACK_OPACITY } from './ds'
import { styles } from './styles'

import type { Props } from './types'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

export const CircularProgress = observer(
  ({
    size = 40,
    strokeWidth = 2.5,
    percent,
    color = _.colorIcon,
    textSize = 10,
    showText = true,
    autoHide,
    style
  }: Props) => {
    const indeterminate = typeof percent !== 'number' || !Number.isFinite(percent)
    const { radius, circumference } = getCircularMetrics(size, strokeWidth)

    const { dashOffset, displayPercent, hidden } = useProgressTransition({
      percent: indeterminate ? null : percent,
      autoHide,
      showText: showText && !indeterminate,
      circumference
    })

    const spin = useSpin(indeterminate)
    const cx = size / 2

    if (hidden) return null

    return (
      <View style={[styles.container, { width: size, height: size }, style]}>
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <Svg width={size} height={size}>
            {/* 起点转到 12 点方向: 默认 dash 从 3 点开始, 不旋转观看上会很别扭 */}
            <G rotation={-90} origin={`${cx}, ${cx}`}>
              <Circle
                cx={cx}
                cy={cx}
                r={radius}
                stroke={color}
                strokeOpacity={TRACK_OPACITY}
                strokeWidth={strokeWidth}
                fill='none'
              />
              <AnimatedCircle
                cx={cx}
                cy={cx}
                r={radius}
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap='round'
                fill='none'
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={dashOffset}
              />
            </G>
          </Svg>
        </Animated.View>
        {!indeterminate && showText && (
          <Text style={styles.text} size={textSize} type='sub'>
            {displayPercent}%
          </Text>
        )}
      </View>
    )
  }
)

export default CircularProgress
