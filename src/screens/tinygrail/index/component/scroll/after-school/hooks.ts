/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 放课之后的下拉蓄风与天空之海
 */
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { breeze, curtain, ease, fish, fix } from './utils'

import type { Props } from '../wheat/types'
import type { Motion } from './types'

export function useClassroom({ clock, wind }: Props) {
  const frame = useDerivedValue(() => Math.floor(clock.value / 40) * 40)
  const pull = useSharedValue(0)
  useAnimatedReaction(
    () => frame.value,
    now => {
      pull.value = now ? Math.max(wind.value.pull, pull.value - 0.09) : 0
    }
  )
  const motion = useDerivedValue(() => breeze(frame.value, wind.value.release, pull.value))
  const sea = useAnimatedStyle(() => ({ opacity: 0.08 + 0.92 * motion.value.sea }))
  const shoal = useAnimatedProps(() => {
    const { sea, time, elapsed } = motion.value
    const t = time % 21
    return {
      d: fish(time, elapsed, sea),
      opacity: sea || 0.6 * ease(t - 15.12) * ease(21 - t)
    }
  })
  const glimmer = useAnimatedProps(() => {
    const { time, sea } = motion.value
    const x = fix(Math.sin(time * 0.8) * 13)
    return {
      opacity: 0.22 + 0.58 * sea,
      d: `M${x} 41q72 -27 128 -8t112 5t121 1t101 -6M${fix(65 - x)} 29q44 -8 89 5t101 -5t160 2M${fix(
        180 + x
      )} 49q34 5 71 -5t85 1M${fix(120 - x)} 18l51 4m39 -7l72 3m14 -6l47 3`
    }
  })
  const rain = useAnimatedProps(() => {
    const t = motion.value.time % 12
    const y = fix(76 + 29 * ease(t / 5) + 113 * ease((t - 5) / 2.3))
    const r = fix(1.7 + 1.3 * ease((t - 4.6) * 2))
    return {
      d: `M97 ${y}q${fix(-2 * r)} ${fix(3 * r)} 0 ${fix(3 * r)}q${fix(2 * r)} 0 0 ${fix(-3 * r)}Z${
        t < 5 ? 'M97 106q-4 6 0 6q4 0 0 -6Z' : ''
      }`,
      opacity: ease(t) * ease(8 - t)
    }
  })
  const bell = useAnimatedStyle(() => {
    const { time, lift } = motion.value
    const angle = Math.sin(time * 1.9) * 0.05 - lift * (0.22 + 0.14 * Math.sin(time * 4))
    return {
      transform: [{ translateY: -106 }, { rotate: `${angle}rad` }, { translateY: 106 }] as const
    }
  })
  const paper = useAnimatedProps(() => {
    const { time, lift } = motion.value
    const x = fix(22 + 6 * Math.sin(time * 2.7) + 14 * lift)
    return {
      d: `M19 163H29Q${fix(x + 3)} 179 ${fix(x + 6)} 197L${fix(x - 5)} 200Q${fix(
        x - 6
      )} 178 19 163Z`
    }
  })
  return { motion, sea, shoal, glimmer, rain, bell, paper }
}

export function useCurtain(motion: Motion, side: number) {
  const shape = useDerivedValue(() => curtain(motion.value.time, motion.value.lift, side))
  const cloth = useAnimatedProps(() => ({ d: shape.value.cloth }))
  const folds = useAnimatedProps(() => ({ d: shape.value.folds }))
  const trim = useAnimatedProps(() => ({ d: shape.value.trim }))
  return { cloth, folds, trim }
}

export function useDesk(motion: Motion) {
  const flip = useDerivedValue(() => {
    const { time, elapsed } = motion.value
    const start = Math.round(time - elapsed)
    return start % 4 === 0 ? ease((elapsed - 0.6) / 0.64) * ease((5.6 - elapsed) / 0.72) : 0
  })
  const photo = useAnimatedStyle(() => {
    const { time, lift } = motion.value
    const turn = flip.value
    const rise = Math.sin(Math.PI * turn)
    return {
      transform: [
        { translateY: -17 * rise - lift * 3 },
        { translateX: 12 * turn },
        { rotate: `${9 + lift * (Math.sin(time * 5) * 4 - 7) - turn * 18}deg` },
        { scaleY: Math.max(0.02, Math.abs(1 - 2 * turn)) }
      ] as const
    }
  })
  const image = useAnimatedStyle(() => ({ opacity: flip.value > 0.5 ? 1 : 0 }))
  const reels = useAnimatedProps(() => {
    const angle = motion.value.time * 1.4
    let d = ''
    for (let i = 0; i < 3; i++) {
      const x = Math.cos(angle + (i * Math.PI * 2) / 3)
      const y = Math.sin(angle + (i * Math.PI * 2) / 3)
      d += `M${fix(23 + x * 2)} ${fix(28 + y * 2)}l${fix(x * 3)} ${fix(y * 3)}M${fix(
        45 + x * 2
      )} ${fix(28 + y * 2)}l${fix(x * 3)} ${fix(y * 3)}`
    }
    return { d }
  })
  const reflection = useAnimatedProps(() => {
    const { time, sea } = motion.value
    const x = fix(14 * Math.sin(time * 1.6))
    return {
      opacity: 0.16 + 0.09 * Math.cos(time * 1.3) + 0.48 * sea,
      d: `M${x} 34q69 -13 121 2t144 -8t180 13M${fix(80 - x)} 55q41 -19 87 -9t138 -4t152 4M${fix(
        301 + x
      )} 19q-12 18 44 27t16 24M${fix(159 - x)} 21q-23 8 17 19t-41 24`
    }
  })
  return { photo, image, reels, reflection }
}
