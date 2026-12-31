/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:44:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 吸顶前最后四分之一的导航过渡
 */
import { useDerivedValue } from 'react-native-reanimated'

import type { DerivedValue } from 'react-native-reanimated'

export function useAnimatedNavbar(progress: DerivedValue<number>) {
  return useDerivedValue(() => Math.max(0, progress.value * 4 - 3))
}
