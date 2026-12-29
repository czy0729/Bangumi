/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 河灯漂移、明暗与水面起伏
 */
import { useAnimatedStyle } from 'react-native-reanimated'
import { useFrame, useScenePull } from '../hooks'

import type { Props } from '../wheat/types'
import type { river } from './utils'

export function useTsukuyomi({ clock, wind }: Props) {
  const frame = useFrame(clock, 50)
  // 远灯与天光变化周期长，按 100ms 步进减少 SVG 图层属性更新。
  const farFrame = useFrame(clock, 100)
  const pull = useScenePull(wind)
  return { frame, farFrame, pull }
}

export function useDistantLights(frame: ReturnType<typeof useFrame>, index: number) {
  return useAnimatedStyle(() => ({
    opacity:
      0.38 + index * 0.15 + 0.085 * Math.sin(frame.value / (2700 + index * 630) + index * 2.4)
  }))
}

export type LanternProps = Pick<ReturnType<typeof useTsukuyomi>, 'frame' | 'pull'> & {
  /** 灯位、色温与漂流周期 */
  lamp: ReturnType<typeof river>['near'][number]
}

export function useLantern({ frame, pull, lamp }: LanternProps) {
  const { phase, period, side, brightness, size } = lamp
  return useAnimatedStyle(() => {
    const t = (frame.value / period + phase) % 1
    const wave = Math.sin(frame.value / (710 + phase * 350) + phase * 23)
    const pulse = Math.sin(frame.value / (890 + phase * 870) + phase * 31)
    const fade = Math.min(1, t * 9, (1 - t) * 9)
    return {
      opacity: fade * Math.min(1, brightness * (0.91 + 0.2 * pulse + 0.07 * wave)),
      transform: [
        { translateX: side * ((t - 0.5) * 49 + 4 * wave + 10 * pull.value) },
        { translateY: (t - 0.5) * 23 + wave * (1.3 + 2 * pull.value) + 6 * pull.value },
        { scale: size * (0.92 + 0.16 * t) }
      ] as const
    }
  })
}
