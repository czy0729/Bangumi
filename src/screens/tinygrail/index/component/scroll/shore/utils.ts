/*
 * @Author: czy0729
 * @Date: 2026-12-29 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 21:00:00
 *
 * 蜻蜓来访、驻足与湖岸波纹
 */
import type { Drop, Frame, Pose, Rest, Visit } from './types'

export const SHORE = 8
export const SPREAD = 1450
export const AFTERGLOW = 13500
export const DROPS = [0, 1, 2] as const

function range(min: number, max: number) {
  'worklet'
  return min + Math.random() * (max - min)
}

function smooth(t: number) {
  'worklet'
  const p = Math.max(0, Math.min(1, t))
  return p * p * (3 - 2 * p)
}

function drift(t: number) {
  'worklet'
  const p = Math.min(t, 1 - t)
  const distance = p < 0.25 ? (p - Math.sin(4 * Math.PI * p) / (4 * Math.PI)) / 2 : p - 0.125
  return t < 0.5 ? distance / 0.75 : 1 - distance / 0.75
}

function shift(x: number, distance: number, width: number) {
  'worklet'
  const dx = Math.random() < 0.5 ? -distance : distance
  return x + dx < 18 || x + dx > width - 18 ? x - dx : x + dx
}

export function visit(now: number, width: number): Visit {
  'worklet'
  const start = now + range(280, 750)
  const fromLeft = Math.random() < 0.5
  const entry = fromLeft ? -52 : width + 52
  const frames: Frame[] = []
  const drops: Drop[] = []
  let rest: Rest | undefined
  let at = start
  let x = entry
  let turn = fromLeft ? 1 : -1
  const speed = range(1, 1.18)
  const pace = range(8, 10)
  const glide = Math.random() < 0.16
  const perch = !glide && Math.random() < 0.38

  function move(
    ms: number,
    to: number,
    y: number,
    tilt: number,
    arc: number = 0,
    opacity: number = 0.94
  ) {
    const distance = Math.abs(to - x)
    at += distance > 8 ? Math.max(ms, 260 + distance * pace) : ms
    if (Math.abs(to - x) > 8) turn = to > x ? 1 : -1
    x = to
    frames.push({ at, x, y, tilt, turn, arc, opacity })
  }

  function hover() {
    move(range(240, 850), x + range(-5, 5), range(-17, -11), range(-0.12, 0.14), range(-3, 3))
  }

  move(0, entry, range(-44, -9), 0.1, 0, 0)
  if (!glide) {
    const aim = range(0.09, 0.72) * width
    move((620 + aim * 2) * speed, fromLeft ? aim : width - aim, range(-18, -12), 0.08, range(-4, 3))
    if (Math.random() < 0.44) {
      hover()
      const back = x - turn * range(28, 94)
      move(range(320, 660), Math.max(18, Math.min(width - 18, back)), -14, 0.14, range(-5, 2))
    }
    if (Math.random() < 0.65) hover()
    const attempts =
      perch && Math.random() < 0.3 ? 0 : Math.random() < 0.56 ? 1 : Math.random() < 0.72 ? 2 : 3
    for (let i = 0; i < attempts; i++) {
      if (i) move(range(280, 580), shift(x, range(39, 80), width), -17, 0.06, range(-3, 1))
      if (Math.random() < (i ? 0.22 : 0.46)) {
        move(range(180, 400), x + turn * 5, -15, -0.23)
        move(range(200, 420), x, -19, 0.08)
        if (Math.random() < 0.28) break
        if (Math.random() < 0.5) hover()
      }
      const center = Math.max(26, Math.min(width - 26, x))
      if (Math.abs(x - center) > 10) move(range(220, 400), center, -17, 0.05)
      // 尾尖旋转后与水纹圆心重合。
      move(range(220, 400), center + turn * 12.4, -SHORE - 6.6, -0.42)
      drops.push({ at, x: center })
      move(range(230, 420), x + turn * 4, range(-20, -16), 0.14, -2)
    }
    if (perch) {
      const spot = range(16, width - 16)
      move(320 + Math.abs(spot - x) * range(2, 4), spot, -12, 0.07, range(-5, 1))
      move(range(300, 610), x, -4, 0)
      const end = at + range(6000, 15000)
      const twitches: number[] = []
      for (let t = at + range(1700, 3400); t < end - 900; t += range(1800, 4600)) twitches.push(t)
      rest = { start: at, end, twitches }
      if (twitches.length && Math.random() < 0.36) {
        const pivot = twitches[Math.floor(Math.random() * twitches.length)]
        move(pivot - at, x, -4, 0)
        turn = -turn
        move(range(230, 330), x, -4, 0, -1)
      }
      move(end - at, x, -4, 0)
      move(range(300, 540), x, -15, 0.16)
      if (Math.random() < 0.46) hover()
    }
  }
  const exit = glide ? width - entry : Math.random() < 0.5 ? -52 : width + 52
  if (glide) move(range(780, 1350), width / 2, range(-15, -10), 0.03, range(-3, 2))
  move((480 + Math.abs(exit - x) * 2.6) * speed, exit, range(-20, -10), 0.18, range(-3, 2), 0)
  const last = drops[drops.length - 1]
  return {
    frames,
    drops,
    rest,
    beat: range(16, 23),
    escape: false,
    next: Math.max(
      start + range(20000, 40000),
      at + range(4000, 9000),
      last ? last.at + SPREAD + AFTERGLOW : 0
    )
  }
}

export function flight(plan: Visit, now: number): Pose | null {
  'worklet'
  const { frames } = plan
  if (now < frames[0].at || now >= frames[frames.length - 1].at) return null
  let i = 1
  while (frames[i].at < now) i++
  const a = frames[i - 1]
  const b = frames[i]
  const t = (now - a.at) / (b.at - a.at)
  const glide = frames.length === 3 && !plan.escape
  const p = glide ? t : smooth(t)
  const arrival = i === 1 && !plan.escape
  const vertical = arrival ? smooth(t ** 1.6) : p
  const first = frames[0]
  const last = frames[frames.length - 1]
  const x = glide
    ? first.x + (last.x - first.x) * drift((now - first.at) / (last.at - first.at))
    : a.x + (b.x - a.x) * drift(t)
  const turn = smooth(t * Math.max(1, (b.at - a.at) / 210))
  const fade = a.opacity ? smooth((t - 0.58) / 0.42) : smooth(t * 2.8)
  return {
    x,
    y: a.y + (b.y - a.y) * vertical + b.arc * 4 * t * (1 - t),
    tilt: a.tilt + (b.tilt - a.tilt) * p,
    turn: a.turn + (b.turn - a.turn) * turn,
    opacity: a.opacity + (b.opacity - a.opacity) * fade
  }
}

export function startle(plan: Visit, now: number, width: number, pull: number): Visit {
  'worklet'
  const pose = flight(plan, now)
  if (!pose || plan.escape) return plan
  const turn = pose.x < width / 2 ? -1 : 1
  const exit = turn < 0 ? -52 : width + 52
  const at = now + range(150, 240)
  const frames = [
    { ...pose, at: now, y: pose.y + pull, arc: 0 },
    { at, x: pose.x + turn * 12, y: -22, tilt: -0.25, turn, arc: -4, opacity: pose.opacity },
    {
      at: at + 340 + Math.abs(exit - pose.x) * 4.2,
      x: exit,
      y: -26,
      tilt: -0.14,
      turn,
      arc: -5,
      opacity: 0
    }
  ]
  return {
    ...plan,
    frames,
    rest: undefined,
    beat: 12,
    escape: true,
    drops: plan.drops.filter(drop => drop.at <= now)
  }
}

export function wingScale(plan: Visit, now: number) {
  'worklet'
  const { rest, beat, frames } = plan
  const phase = (now - frames[0].at) / beat
  if (!rest || now < rest.start || now >= rest.end) return 0.68 + 0.3 * Math.sin(phase)
  const elapsed = now - rest.start
  const left = rest.end - now
  if (elapsed < 1100) {
    const f = elapsed / 1100
    return 1 - (1 - smooth(f)) * (0.32 - 0.3 * Math.sin(phase - (elapsed * f) / (2 * beat)))
  }
  if (left < 360) return 1 - smooth(1 - left / 360) * (0.32 - 0.3 * Math.sin(phase))
  for (const t of rest.twitches) {
    const p = (now - t) / 320
    if (p >= 0 && p <= 1) return 1 - 0.18 * Math.sin(p * Math.PI) * Math.sin(p * 9) ** 2
  }
  return 1
}

export function wash(age: number) {
  'worklet'
  const swell = smooth(age / 880)
  const fade = smooth((age - 1300) / (AFTERGLOW - 1300))
  return {
    opacity: smooth(age / 180) * (1 - fade) * (1 - 0.48 * smooth(age / 1600)),
    width: 0.1 + 0.9 * swell - 0.34 * fade,
    height: 0.42 + 0.58 * Math.sin(Math.PI * swell)
  }
}
