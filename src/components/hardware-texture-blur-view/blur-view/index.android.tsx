/*
 * @Author: czy0729
 * @Date: 2023-08-08 16:38:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 02:00:00
 */
import Animated from 'react-native-reanimated'
import { _ } from '@stores'
import { stl } from '@utils'
import { BlurView } from '../../blur-layer/surface'

import type { HardwareTextureBlurViewProps } from '../type'

/** 毛玻璃模糊层, 渲染实际高斯模糊效果 */
export const HardwareTextureBlurView = ({
  style,
  containerStyle
}: HardwareTextureBlurViewProps) => {
  return (
    <Animated.View style={style} pointerEvents='none' removeClippedSubviews>
      <BlurView style={stl(_.absoluteFill, containerStyle)} intensity={100} tint='default' />
    </Animated.View>
  )
}
