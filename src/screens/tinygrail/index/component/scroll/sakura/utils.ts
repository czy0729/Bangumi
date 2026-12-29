/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:00:00
 *
 * 电车经过与樱瓣轨迹
 */
import type { Bloom, Petal } from './types'

export const SLOTS = [0, 1, 2, 3, 4, 5] as const
export const ARRIVAL = 7000
export const LEAVE = ARRIVAL + 6000
export const PASS = LEAVE + ARRIVAL
export const TRAIN_WIDTH = 156
export const WAKE = 1650
export const LIGHT_UP = 800

const HEAD = 'a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0 -3.6'
const SEATED = `5${HEAD}m-2 5q2 -2 4 0l.4 3.5h3v4.5h-1.5v-3h-6Z`
const STANDING = `3${HEAD}m-2 5q2 -2 4 0l.5 5h-.8v5h-1.4l-.3 -5l-.4 5h-1.4v-5h-.7Z`
const PLACES = [31, 44, 12, 85, 102, 124].map((x, i) => `M${x} ${i < 2 ? SEATED : STANDING}`)

export function passengers(current: string[] = []) {
  'worklet'
  const roll = Math.random()
  const vacant = PLACES.filter(place => !current.includes(place))
  if (!current.length) {
    const count = roll < 0.6 ? 1 : roll < 0.86 ? 2 : roll < 0.97 ? 3 : 4
    const initial: string[] = []
    while (initial.length < count) {
      initial.push(vacant.splice(Math.floor(Math.random() * vacant.length), 1)[0])
    }
    return initial
  }
  const next = current.slice()
  const index = Math.floor(Math.random() * current.length)
  if (roll < 0.18 && current.length < 4)
    next.push(vacant[Math.floor(Math.random() * vacant.length)])
  else if (roll < 0.6 && current.length > 1) next.splice(index, 1)
  else if (roll >= 0.6) next[index] = vacant[Math.floor(Math.random() * vacant.length)]
  else return current
  return next
}

export function trainX(age: number, width: number) {
  'worklet'
  const center = (width - TRAIN_WIDTH) / 2
  const distance = (width + TRAIN_WIDTH) / 2
  if (age < ARRIVAL) return center + distance * (1 - Math.sin((age / ARRIVAL) * Math.PI * 0.5))
  if (age < LEAVE) return center
  return center - distance * (1 - Math.cos(((age - LEAVE) / ARRIVAL) * Math.PI * 0.5))
}

export function lampOpacity(age: number) {
  'worklet'
  const dim = Math.max(0, Math.min(1, (age - ARRIVAL) / LIGHT_UP, (LEAVE - age) / LIGHT_UP))
  return 0.88 - 0.66 * dim
}

export function wakePose(age: number, index: number, width: number, track: number) {
  'worklet'
  const origin = width * (0.92 - index * 0.166 + Math.sin(index * 4) * 0.05)
  // 按车尾经过卡边的时刻计时，停站期间花瓣仍会落下。
  const offset = (2 * origin - width - TRAIN_WIDTH) / (track + TRAIN_WIDTH)
  const travel = (Math.acos(1 - Math.min(1, Math.abs(offset))) * 2 * ARRIVAL) / Math.PI
  const passed = offset > 0 ? ARRIVAL - travel : LEAVE + travel
  const p = (age - passed) / WAKE
  if (p <= -1 || p >= 1) return null
  if (p <= 0) {
    const fall = Math.min(1, (1 + p) * 1.6)
    return {
      x: origin + (1 - fall) * 12,
      y: -2 - (1 - fall) * 10,
      tilt: index * 47 + (1 - fall) * 80,
      opacity: 0.8 * fall
    }
  }
  const arc = Math.sin(Math.PI * p)
  return {
    x: origin - 48 * p + Math.sin(p * 8 + index) * 9 * arc,
    y: -2 - (24 + (index % 3) * 9) * arc - 10 * p,
    tilt: 47 * index + 320 * p,
    opacity: 0.8 * Math.min(1, (1 - p) * 2)
  }
}

export function bloom(now: number) {
  'worklet'
  const shower = 14000 + Math.random() * 7000
  const count = 3 + Math.floor(Math.random() * 4)
  const petals = SLOTS.slice(0, count).map(index => {
    const far = index === 1 || index === 4
    const side = Math.random() < 0.62 ? -1 : 1
    const delay = index < 2 ? 600 + index * 4200 : shower + Math.random() * 2100
    const start = now + delay + Math.random() * 1200
    const land = start + (far ? 7900 : 5100) + Math.random() * 1900
    const slide = land + 1500 + Math.random() * 2400
    return {
      start,
      land,
      slide,
      end: slide + 2400 + Math.random() * 1500,
      side,
      far,
      x: 0.1 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
      size: (far ? 0.46 : 0.8) + Math.random() * 0.25,
      drift: 10 + Math.random() * 16,
      lift: -1
    }
  })
  return { petals, next: Math.max(...petals.map(petal => petal.end)) + 4100 + Math.random() * 4600 }
}

export function scatter(plan: Bloom, now: number): Bloom {
  'worklet'
  return {
    ...plan,
    petals: plan.petals.map(petal =>
      petal.lift < 0 && now >= petal.land && now < petal.end ? { ...petal, lift: now } : petal
    )
  }
}

export function pose(petal: Petal, now: number, width: number, edge: number, radius: number) {
  'worklet'
  const { start, land, slide, end, side, size, far, phase, drift, lift } = petal
  const airborne = lift >= 0
  const exit = airborne ? lift : end
  const out = Math.max(0, (now - exit) / 1650)
  if (now < start || out >= 1) return null
  const fall = Math.min(1, (now - start) / (land - start))
  const glide = Math.max(0, (Math.min(now, exit) - slide) / (end - slide))
  const along = 0.5 - 0.5 * Math.cos(glide * Math.PI)
  const angle = phase + fall * 11
  const flutter = Math.sin(angle) * Math.sin(Math.PI * fall)
  const inset = radius + (width * petal.x - radius) * (1 - along)
  const origin = Math.min(width * 0.21, 90) + Math.cos(phase) * 24
  const offset = origin * (1 - fall) + inset * fall + flutter * drift
  const from = side < 0 ? 62 + Math.sin(phase) * 32 : edge * 0.52
  const descent =
    from +
    (edge - from - 2) * fall +
    flutter * 9 +
    6 * Math.sin(2 * angle) * Math.sin(Math.PI * fall)
  const corner = Math.min(1, out * 2.6) * Math.PI * 0.5
  const liftY = airborne
    ? -82 * Math.sin(out * 1.9)
    : radius * (1 - Math.cos(corner)) + 44 * out ** 2
  const liftX = airborne
    ? out * (54 + drift)
    : radius * Math.sin(corner) + 10 * Math.sin(out * Math.PI)
  const flip = Math.cos(angle * 1.4 + out * 9)
  return {
    x: (side < 0 ? offset : width - offset) + side * liftX,
    y: descent + liftY - Math.sin(Math.PI * glide) * 2,
    tilt: 12 * Math.cos(phase) + side * ((fall - 1) * 290 + along * 180 + out * 315),
    fold: 1 - (1 - Math.abs(flip)) * 0.82 * Math.min(1, (1 - fall) * 5 + out * 5),
    size,
    opacity: (far ? 0.53 : 0.9) * Math.min(1, fall * 7, (1 - out) * 1.8)
  }
}
