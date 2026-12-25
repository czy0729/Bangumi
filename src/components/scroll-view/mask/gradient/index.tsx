/*
 * @Author: czy0729
 * @Date: 2026-08-18 10:00:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-18 10:00:00
 */
import { memo, useMemo } from 'react'
import Animated from 'react-native-reanimated'
import { LinearGradient } from '../../../linear-gradient'
import { _ } from '@stores'
import { GRADIENT_DIRECTION, GRADIENT_DIRECTION_VERTICAL } from './ds'

import type { MaskGradientProps } from './types'

/** 单个渐隐遮罩层, 右侧通过 reverse 反向渐变实现镜像淡出 */
function MaskGradient({
  positionStyle,
  animatedStyle,
  colors,
  width,
  height,
  reverse = false
}: MaskGradientProps) {
  const vertical = height !== undefined
  const [start, middle, end] = colors

  // 解构重排得到可变元组, 满足 LinearGradient.colors 的 readonly 元组类型
  const resolvedColors = useMemo<[string, string, string]>(
    () => (reverse ? [end, middle, start] : [start, middle, end]),
    [start, middle, end, reverse]
  )
  const style = useMemo(
    () => [positionStyle, animatedStyle, vertical ? { height } : { width }],
    [positionStyle, animatedStyle, vertical, width, height]
  )

  return (
    <Animated.View style={style} pointerEvents='none'>
      <LinearGradient
        style={_.absoluteFill}
        colors={resolvedColors}
        {...(vertical ? GRADIENT_DIRECTION_VERTICAL : GRADIENT_DIRECTION)}
      />
    </Animated.View>
  )
}

export default memo(MaskGradient)
