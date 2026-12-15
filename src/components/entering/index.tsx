/*
 * @Author: czy0729
 * @Date: 2026-10-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-15 00:00:00
 *
 * 前 N 项进场动画
 */
import Animated, { FadeInDown } from 'react-native-reanimated'

import type { Props as EnteringProps } from './types'
export type { EnteringProps }

const ENTERING = FadeInDown.duration(640)

/** 前 N 项包 FadeInDown, 第 N 项起不产生额外 View */
export const Entering = ({ index, num, children }: EnteringProps) => {
  if (index >= num) return <>{children}</>

  return <Animated.View entering={ENTERING}>{children}</Animated.View>
}

export default Entering
