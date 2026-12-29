/*
 * @Author: czy0729
 * @Date: 2026-12-29 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 麦浪传播与卡边麦粒轨迹
 */
import type { Forecast } from './types'

export const GRAINS = [0, 1, 2, 3] as const
export const SETTLE = 3000

const RETURN_AT = 7400
const RETURN_DURATION = 650
export const VISIT_DURATION = RETURN_AT + RETURN_DURATION

export function nextVisit(now: number) {
  'worklet'
  return now + 5000 + Math.random() * 4000
}

export function forecast(now: number, visit?: number) {
  'worklet'
  const gust = now + 15000 + Math.random() * 12000
  const count = 2 + Math.floor(Math.random() * 3)
  const grains = GRAINS.slice(0, count).map(index => ({
    x: 0.1 + ((index + 0.12 + Math.random() * 0.76) / count) * 0.78,
    start: now + 1500 + Math.random() * (gust - now - 5500),
    duration: 1350 + Math.random() * 850,
    height: 15 + Math.random() * 15,
    drift: 24 + Math.random() * 32,
    tilt: Math.random() * 36 - 18
  }))
  return {
    start: now,
    visit: visit ?? nextVisit(now),
    gust,
    grains,
    strength: 13 + Math.random() * 11,
    travel: 720 + Math.random() * 440,
    duration: 1250 + Math.random() * 500
  }
}

export function bend(now: number, x: number, pull: number, wind: Forecast | null, release: number) {
  'worklet'
  const wave = 0.5 + 0.5 * Math.sin(now * 0.00115 - x * 7.5)
  const breeze = 7 + 3 * Math.sin(now * 0.00037 - x * 2)
  const sway = breeze * wave ** 2 + 1.2 * Math.sin(now * 0.00151 - x * 16)
  if (!wind) return 4 + sway
  const age = now - x * wind.travel
  const front = Math.min(1, Math.max(0, (age - wind.gust) / wind.duration))
  const manual = Math.min(1, Math.max(0, (age - release) / 1050))
  const gust = wind.strength * Math.sin(Math.PI * front) ** 2
  return 4 + sway + 19 * pull + Math.max(gust, 30 * Math.sin(Math.PI * manual) ** 2)
}

function ease(elapsed: number, duration: number) {
  'worklet'
  const t = Math.min(1, Math.max(0, elapsed / duration))
  return t * t * (3 - 2 * t)
}

export function harvest(now: number, plan: Forecast | null) {
  'worklet'
  const time = plan ? now - plan.visit : -1
  const roll = ease(time, 1700)
  const reach = ease(time - 1050, 650)
  const curl = ease(time - 1700, 380)
  const hide = ease(time - 2080, 460)
  const peek = ease(time - 3650, 900)
  const back = ease(time - RETURN_AT, RETURN_DURATION)
  return { roll, reach, curl, hide, peek, back }
}

export function grainPose(now: number, wind: Forecast, index: number) {
  'worklet'
  const grain = wind.grains[index]
  if (!grain || now < grain.start || grain.start >= wind.gust) return null
  const { start, x, duration, height, drift, tilt } = grain
  const age = now - start
  const fall = Math.min(1, age / duration)
  const bounce = Math.min(1, Math.max(0, (age - duration) / 340))
  const lift = Math.max(0, (now - wind.gust - x * wind.travel - 90) / wind.duration)
  if (lift >= 1) return null
  const arc = Math.sin(Math.PI * fall)
  const hop = Math.sin(Math.PI * bounce)
  const rise = lift * (height + 12) * (2 + Math.sin(7 * lift))
  return {
    x,
    dx: -drift * (1 - fall) - 4 * (1 - bounce) + lift * (90 + 62 * lift),
    dy: -height * (1 - fall + arc) - 5 * hop - rise,
    tilt: tilt + (180 + drift) * (fall - 1) + 35 * hop + 380 * lift,
    opacity: Math.min(1, fall * 5, (1 - lift) * 2)
  }
}

function stalk(x: number, height: number, lean: number) {
  const y = 60 - height
  const tip = x + lean
  const stem = `M${x} 80Q${x - lean} ${y + 10} ${tip} ${y}v-12m-2 4l-2 -6m6 5l2 -6`
  let ear = `M${tip} ${y - 8}q-2 -2 0 -5q2 3 0 5Z`
  for (let i = 0; i < 4; i++) {
    const base = `M${tip} ${y - i * 2}`
    ear += `${base}q-3 0 -3 -4q3 1 3 4Z${base}q3 0 3 -4q-3 1 -3 4Z`
  }
  return { stem, ear }
}

export const SHEAVES = Array.from({ length: 14 }, (_, i) => {
  const x = i / 13
  const rise = 15 * (2 * x - 1) ** 2 + 3 * Math.sin(13 * x)
  const stalks = Array.from({ length: 6 }, (_, j) => {
    const phase = i * 73 + j * 39
    return stalk(
      9 + j * 6,
      Math.round(9 + rise + 6 * Math.sin(phase)),
      Math.round(4 * Math.cos(phase))
    )
  })
  return {
    x,
    left: `${100 * x}%` as const,
    stems: stalks.map(item => item.stem).join(''),
    ears: stalks.map(item => item.ear).join('')
  }
})
