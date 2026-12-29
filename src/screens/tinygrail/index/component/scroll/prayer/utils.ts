/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿事件与姿态计算
 */
import { DURATION, EVENTS } from './ds'

import type { NightEvent } from './types'

export function nextEvent(
  now: number,
  previous: NightEvent | null,
  pull: boolean = false
): NightEvent {
  'worklet'
  const catAt = !previous
    ? now + 1500 + Math.random() * 2000
    : previous.kind === 'cat'
    ? now + 19000 + Math.random() * 12000
    : previous.catAt
  const start = now + (pull ? 420 : 4500 + Math.random() * 4500)
  const choices = EVENTS.filter(kind => kind !== previous?.kind)
  const kind = pull ? 'birds' : choices[Math.floor(Math.random() * choices.length)]
  const pace = 0.85 + Math.random() * 0.3
  const direction = Math.random() < 0.5 ? -1 : 1
  const duration = DURATION[kind] * pace
  // 其他事件结束后给黑猫留一段安静的出场间隔。
  if (start + duration + 2500 > catAt) {
    return { kind: 'cat', start: catAt, duration: DURATION.cat * pace, direction, catAt }
  }
  return { kind, start, duration, direction, catAt }
}

export function pulse(t: number, rise: number = 0.22, fall: number = 0.22) {
  'worklet'
  const p = Math.max(0, Math.min(1, t / rise, (1 - t) / fall))
  return p * p * (3 - 2 * p)
}

export function breeze(t: number, phase: number, gust: number) {
  'worklet'
  const air = 0.48 + 0.22 * Math.sin(t / 2.7 + phase) + 0.18 * Math.sin(t / 5.3)
  return (
    air * (Math.sin(t * 1.72 + phase) + 0.43 * Math.sin(t * 2.93)) +
    pulse((t - gust) / 3.4, 0.18, 0.82) * (1.6 + 0.38 * Math.sin(t * 5.7))
  )
}

const WINDOWS = ['M3 154h4', 'M11 161h4', 'M294 153h4', 'M301 161h5', 'M423 177h5', 'M415 185h3']

export function lightsAt(second: number, phase: number) {
  'worklet'
  let d = 'M0 0'
  for (let i = 0; i < WINDOWS.length; i++) {
    const slot = Math.floor((second + phase + i * 13) / (7 + i * 2))
    if (Math.sin(phase + slot * 77.61 + i * 29.81) > 0.32) d += WINDOWS[i]
  }
  return d
}

export function catPose(visit: number, width: number, inset: number, leap: number) {
  'worklet'
  const t = Math.abs(visit)
  const back = leap || 0.79
  const up = Math.max(0, Math.min(1, (t - back) / 0.105))
  const down = Math.max(0, Math.min(1, (t - 0.19) / 0.105))
  const travel = down - up
  const edge = travel * travel * (3 - 2 * travel)
  const time = Math.min(t, back)
  const short = visit < 0
  const walk = pulse((time - 0.35) / 0.41, short ? 0.26 : 0.4, short ? 0.26 : 0.4)
  const peek = short ? pulse((time - 0.46) / 0.19, 0.28, 0.28) * (1 - up) : 0
  const distance = Math.min(114, width * 0.31) * (short ? 0.38 : 1)
  const x = Math.min(58, width * 0.14) + distance * walk
  const transit = 1 - edge
  const roof = 96 - inset
  const side = 21 - inset
  // 跳跃中段贴左边缘，避开余额和涨跌数字。
  const left = side + (roof - side) * transit ** 3 + (x - side) * edge ** 6
  const airborne = 4 * edge * transit
  const slope = 6 * (x - side) * edge ** 5 - 3 * (roof - side) * transit ** 2
  const returning = time >= 0.555
  const facing = edge < 1 ? Math.sign((up > 0 ? -1 : 1) * slope) || 1 : returning ? -1 : 1
  const turn = pulse((time - 0.525) / 0.06, 0.46, 0.46) * (1 - up)
  const moving = Math.min(1, walk * 10, (1 - walk) * 10) * Math.max(0, 1 - up * 6)
  // 步相按实际行程计算，步幅不随出场时长改变。
  const phase = ((returning ? 2 - walk : walk) * distance) / 22
  const crouch =
    pulse((t - 0.164) / 0.035) +
    pulse((t - 0.287) / 0.042) +
    pulse((t - back + 0.025) / 0.035) +
    pulse((t - back - 0.094) / 0.043)
  return {
    left,
    edge,
    facing,
    airborne,
    moving,
    phase,
    peek,
    crouch,
    pitch: (down < 1 ? 1 : -1) * airborne * 21,
    front: Math.max(turn, Math.min(1, peek * 3)),
    pivot: airborne * Math.max(0, 1 - Math.abs(slope) / 120),
    bob: moving * Math.cos(phase * 4 * Math.PI) * 0.65,
    tail: Math.sin(t * 25) * 2.8 + Math.sin(phase * Math.PI * 2) * moving * 1.6,
    lift: 36 * edge * transit + 23 * Math.sin(Math.PI * Math.min(1, edge * 3)),
    opacity: pulse(t, 0.065, 0.06) * (1 - pulse(t - back - 0.12, 0.064)),
    blink: pulse((t - 0.536) / 0.016),
    look: pulse((time - 0.51) / 0.085) * (1 - up)
  }
}

export function legs(p: ReturnType<typeof catPose>, far: boolean) {
  'worklet'
  let d = ''
  for (let i = 0; i < 2; i++) {
    const front = i === 1
    const hip = front ? 30 : 17
    const phase = (p.phase + (far ? 0.5 : 0) + (front ? 0.38 : 0)) % 1
    const swing = Math.max(0, (phase - 0.5) * 2)
    const reach = phase < 0.5 ? 5.5 - phase * 22 : -5.5 * Math.cos(swing * Math.PI)
    const planted = (far ? -1.5 : 1.5) + (front ? 1 : 3)
    const dx = planted * (1 - p.moving) + reach * p.moving + (front ? 4 : -7) * p.airborne
    const y = 26.6 - 3.4 * Math.sin(Math.PI * swing) * p.moving - (far ? 5 : 3) * p.airborne
    const knee = hip + dx * 0.46 + (front ? -0.9 : 1.7)
    d += `M${hip} ${17 + p.bob}Q${knee} ${y - 3} ${hip + dx} ${y}h1.6`
  }
  return d
}

export function hands(date: Date) {
  const minutes = date.getMinutes()
  return { hour: (date.getHours() % 12) * 30 + minutes / 2, minute: minutes * 6 }
}
