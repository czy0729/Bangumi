/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿与黑猫来访驱动
 */
import { useEffect, useState } from 'react'
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue
} from 'react-native-reanimated'
import { useActive, useStableFn, useTimerBag } from '@utils/hooks'
import { MAX_DEPTH } from '../snowfall/utils'
import { breeze, catPose, hands, legs, lightsAt, nextEvent, pulse } from './utils'
import { ROOF_EDGE } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { CatProps, NightEvent, Props } from './types'

export function useDial() {
  const active = useActive()
  const timers = useTimerBag()
  const [date, setDate] = useState(() => new Date())
  useEffect(() => {
    if (!active) return
    function sync() {
      const now = new Date()
      setDate(now)
      const ms = now.getSeconds() * 1000 + now.getMilliseconds()
      const end = !now.getMinutes() && ms < 12000 ? 12000 : 60000
      timers.after(end - ms, sync, 'dial')
    }
    sync()
    return () => {
      timers.cancel('dial')
    }
  }, [active, timers])
  const { hour, minute } = hands(date)
  return {
    /** 时针角度 */
    hour,
    /** 分针角度 */
    minute,
    /** 是否整点报时 */
    chime: !date.getMinutes() && date.getSeconds() < 12
  }
}

function useNight({ clock, release }: Props) {
  const event = useSharedValue<NightEvent | null>(null)
  const gust = useSharedValue(-10)
  const frame = useDerivedValue(() => Math.floor(clock.value / 40) * 40)
  useAnimatedReaction(
    () => frame.value,
    (now, last) => {
      if (last !== null && now < last) {
        gust.value = -10
        event.value = null
      }
      const current = event.value
      if (!current || now >= current.start + current.duration) {
        event.value = nextEvent(now, current)
      }
    }
  )
  useAnimatedReaction(
    () => release.value,
    (time, last) => {
      if (last === null || time < 0 || time / 1000 - gust.value < 8 || Math.random() > 0.45) return
      gust.value = time / 1000
      const current = event.value
      if (
        current &&
        current.kind !== 'cat' &&
        current.start > time + 1000 &&
        Math.random() < 0.42
      ) {
        event.value = nextEvent(time, current, true)
      }
    }
  )
  const progress = useDerivedValue(() => {
    const current = event.value
    if (!current) return 0
    return Math.max(0, Math.min(1, (frame.value - current.start) / current.duration))
  })
  const kind = useDerivedValue(() => (progress.value > 0 ? event.value?.kind : undefined))
  const direction = useDerivedValue(() => event.value?.direction ?? 1)
  return { frame, gust, progress, kind, direction }
}

export function usePrayer(props: Props) {
  const [phase] = useState(() => Math.random() * 60)
  const { frame, gust, progress, kind, direction } = useNight(props)
  const clouds = useAnimatedStyle(() => {
    const t = frame.value / 1000
    const drift = 14 * Math.sin(t / 9 + phase) + 5 * Math.sin(t / 4.1)
    return { transform: [{ translateX: drift - 4 * pulse((t - gust.value) / 5) }] }
  })
  const ribbon = useAnimatedStyle(() => {
    const angle = 0.088 * breeze(frame.value / 1000, phase, gust.value)
    return {
      transform: [{ translateX: 24 }, { rotate: `${angle}rad` }, { translateX: -24 }] as const
    }
  })
  const lock = useAnimatedStyle(() => {
    const angle = 0.064 * breeze(frame.value / 1000 - 0.24, phase, gust.value)
    return {
      transform: [{ translateX: 12 }, { rotate: `${angle}rad` }, { translateX: -12 }] as const
    }
  })
  const head = useAnimatedStyle(() => {
    const look = kind.value === 'look' ? pulse(progress.value, 0.34, 0.4) : 0
    const glance = kind.value === 'cat' ? pulse((progress.value - 0.13) * 3) : 0
    const angle = 0.105 * direction.value * look + 0.085 * glance
    return {
      transform: [
        { translateX: angle * 17 },
        { translateY: glance - 2 * look },
        { rotate: `${angle}rad` }
      ] as const
    }
  })
  const { visit } = props
  useAnimatedReaction(
    () => (kind.value === 'cat' ? progress.value * direction.value : 0),
    value => {
      visit.value = value
    }
  )
  useEffect(
    () => () => {
      visit.value = 0
    },
    [visit]
  )
  const birds = useAnimatedStyle(() => {
    if (kind.value !== 'birds') return { opacity: 0 }
    const t = progress.value
    return {
      opacity: 0.86 * pulse(t, 0.09, 0.26),
      transform: [
        { translateX: -113 * t },
        { translateY: 31 * Math.sin(t * 2.9) + direction.value * 9 * t },
        { scaleY: 0.72 + 0.28 * Math.sin(52 * t) }
      ] as const
    }
  })
  const train = useAnimatedStyle(() => {
    if (kind.value !== 'train') return { opacity: 0 }
    const t = progress.value
    return {
      opacity: 0.64 * pulse(t),
      transform: [{ translateX: -41 + (t - 0.5) * direction.value * 165 }]
    }
  })
  const second = useDerivedValue(() => Math.floor(frame.value / 1000))
  const lights = useDerivedValue(() => lightsAt(second.value, phase))
  const windows = useAnimatedProps(() => ({ d: lights.value }))
  const shadow = useAnimatedProps(() => {
    if (kind.value !== 'window') return { opacity: 0, d: 'M0 0' }
    const t = progress.value
    const x = 4 + 9 * (direction.value > 0 ? t : 1 - t)
    return { opacity: pulse(t), d: `M2 148h14v4H2ZM${x} 152v-2q1 -3 2 0v2Z` }
  })
  const magic = useDerivedValue(() => (kind.value === 'magic' ? progress.value : 0))
  const mist = useAnimatedStyle(() => ({
    opacity: 0.56 * pulse(magic.value, 0.32, 0.38),
    transform: [{ translateX: 60 - 120 * magic.value }]
  }))
  const fence = useAnimatedProps(() => {
    const t = magic.value
    const i = Math.floor((t - 0.24) * 10)
    if (i < 0 || i > 3) return { d: 'M0 0', opacity: 0 }
    return {
      d: `M${396 - i * 24} 189l4 6 -4 6 -4 -6Z`,
      opacity: 0.54 * pulse((t - 0.24) * 10 - i, 0.4, 0.6)
    }
  })
  const star = useAnimatedStyle(() => ({ opacity: pulse((magic.value - 0.62) * 5, 0.3, 0.7) }))
  return {
    /** 云层动画 */
    clouds,
    /** 少女发带 */
    ribbon,
    /** 少女发锁 */
    lock,
    /** 少女头部 */
    head,
    /** 飞鸟 */
    birds,
    /** 电车 */
    train,
    /** 窗灯 */
    windows,
    /** 窗影 */
    shadow,
    /** 魔法薄雾 */
    mist,
    /** 栏杆星点 */
    fence,
    /** 星光 */
    star
  }
}

export function useCat({ visit, target, wind }: CatProps) {
  const width = useSharedValue(0)
  const leap = useSharedValue(0)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    width.value = nativeEvent.layout.width
  })
  useAnimatedReaction(
    () => visit.value !== 0,
    active => {
      if (!active) leap.value = 0
    }
  )
  useAnimatedReaction(
    () => wind.value.release,
    (now, last) => {
      const t = Math.abs(visit.value)
      if (last === null || now === last || now < 0 || leap.value || t < 0.31 || t > 0.72) return
      if (target.value.visible === 1 && Math.random() < 0.38) leap.value = t + 0.018
    }
  )
  const pose = useDerivedValue(() => {
    if (!visit.value || !width.value || !target.value.trackWidth) return null
    const { trackWidth, edge, pull, visible } = target.value
    const p = catPose(visit.value, width.value, (trackWidth - width.value) / 2, leap.value)
    const brace = Math.min(1, wind.value.pull * 1.8) * p.edge
    const base = edge - (1 - visible) * MAX_DEPTH * p.edge
    const y = base - (ROOF_EDGE + pull) * (1 - p.edge) - p.lift
    return { ...p, y, brace, opacity: p.opacity * (1 - p.edge * (1 - visible)) }
  })
  const position = useAnimatedStyle(() => {
    const p = pose.value
    if (!p) return { opacity: 0 }
    return { opacity: p.opacity, transform: [{ translateX: p.left }, { translateY: p.y }] as const }
  })
  const profile = useAnimatedStyle(() => {
    const p = pose.value
    if (!p) return { opacity: 0 }
    const scale = 1 - p.front * 0.44 - p.crouch * 0.09 + p.airborne * 0.08 - p.pivot * 0.57
    return {
      opacity: p.front < 0.66 ? 1 : 0,
      transform: [{ scaleX: p.facing * scale }, { rotate: `${p.pitch}deg` }] as const
    }
  })
  const far = useAnimatedProps(() => ({ d: pose.value ? legs(pose.value, true) : 'M0 0' }))
  const feet = useDerivedValue(() => (pose.value ? legs(pose.value, false) : 'M0 0'))
  const near = useAnimatedProps(() => ({ d: feet.value }))
  const ink = useAnimatedProps(() => ({ d: feet.value }))
  const curl = useDerivedValue(() => {
    const p = pose.value
    if (!p) return 'M0 0'
    const tip = 8 + p.tail + 8 * p.airborne + 4 * p.crouch
    return `M15 ${16 + p.bob}C5 20 10 ${tip - 5} 4 ${tip}Q2 ${tip + 2} 4 ${tip + 4}`
  })
  const tail = useAnimatedProps(() => ({ d: curl.value }))
  const rim = useAnimatedProps(() => ({ d: curl.value }))
  const spine = useAnimatedStyle(() => {
    const p = pose.value
    if (!p) return { opacity: 0 }
    const press = p.crouch * 0.3 + p.brace * 0.16
    return {
      opacity: 1,
      transform: [{ translateY: p.bob + 7 * press }, { scaleY: 1 - press }] as const
    }
  })
  const muzzle = useAnimatedStyle(() => {
    const p = pose.value
    if (!p) return { opacity: 0 }
    const dip = p.crouch * 3 + p.brace * 2 + p.look * 3 + p.bob * 0.6
    return {
      opacity: 1,
      transform: [
        { translateX: -4 * p.front },
        { translateY: dip },
        { rotate: `${p.look * 22 - p.brace * 8}deg` }
      ] as const
    }
  })
  const front = useAnimatedStyle(() => ({ opacity: (pose.value?.front ?? 0) >= 0.66 ? 1 : 0 }))
  const body = useAnimatedStyle(() => ({
    transform: [{ translateY: 4 + 14 * (pose.value?.peek ?? 0) }]
  }))
  const face = useAnimatedStyle(() => {
    const p = pose.value
    if (!p) return { opacity: 0 }
    const y = 4 + Math.min(11, 3 * p.brace + 9 * p.peek + 1.5 * p.look)
    return { opacity: 1, transform: [{ translateY: y }, { rotate: `${p.look * 9}deg` }] as const }
  })
  const ears = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 + (pose.value?.brace ?? 0) * 0.65 }]
  }))
  const blink = useDerivedValue(() => 1 - (pose.value?.blink ?? 0) * 0.92)
  const eyes = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.value }] }))
  const sideEye = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.value }] }))
  return {
    /** 容器布局回调 */
    onLayout,
    /** 整体位移 */
    position,
    /** 侧面轮廓 */
    profile,
    /** 远侧腿 */
    far,
    /** 近侧腿 */
    near,
    /** 墨色腿 */
    ink,
    /** 尾巴 */
    tail,
    /** 尾巴亮边 */
    rim,
    /** 脊背 */
    spine,
    /** 口鼻 */
    muzzle,
    /** 正面层 */
    front,
    /** 身体 */
    body,
    /** 脸部 */
    face,
    /** 耳朵 */
    ears,
    /** 眼睛 */
    eyes,
    /** 侧眼 */
    sideEye
  }
}
