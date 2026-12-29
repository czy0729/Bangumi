/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 远岸串天猴轨迹与曳光
 */
export function createFlight() {
  return {
    period: 9000 + Math.random() * 2800,
    phase: Math.random() * Math.PI * 2,
    pairPhase: Math.random() * Math.PI * 2
  }
}

// worklet 在声明时捕获依赖，point 需先于 flightAt 初始化。
function point(t: number, phase: number, origin: number, height: number, lean: number) {
  'worklet'
  const sway = Math.sin(t * 14 + phase) * 1.15 + Math.sin(t * 27 + phase) * 0.35
  return {
    x: Math.round((origin + lean * t ** 2 + sway * t) * 10) / 10,
    y: Math.round((234 - height * t * (1.3 - 0.3 * t)) * 10) / 10
  }
}

export function flightAt(
  time: number,
  still: boolean,
  flight: ReturnType<typeof createFlight>,
  slot: 0 | 1 = 0
) {
  'worklet'
  if (slot === 1 && still) return null
  const cycle = still ? 0 : Math.floor(time / flight.period)
  const phase = flight.phase + cycle * 2.4
  if (slot === 1 && Math.sin(phase + flight.pairPhase) <= 0.76) return null
  const delay = flight.period * (0.44 + 0.16 * Math.sin(phase))
  const duration =
    slot === 0 ? 1100 + 220 * Math.cos(phase * 1.7) : 1100 + 220 * Math.cos(phase * 1.7 + 0.55)
  const gap = slot === 0 ? 0 : 720 + 220 * Math.cos(phase * 1.6 + 0.8)
  const age = still ? duration * 0.76 : (time % flight.period) - delay - gap
  if (age <= 0 || age >= duration + 620) return null

  const left = slot === 0 ? still || Math.sin(phase * 1.1) > 0 : Math.sin(phase * 1.1) <= 0
  const origin = (left ? 74 : 358) + 26 * Math.cos(phase + (slot === 0 ? 0 : 1.9))
  const height = 103 + 26 * Math.sin(phase * 1.3 + (slot === 0 ? 0 : 0.9))
  const lean = (left ? 1 : -1) * (12 + 19 * Math.cos(phase * 2.1 + (slot === 0 ? 0 : 0.5)))
  const elapsed = Math.max(0, age - duration)
  const flash = Math.max(0, 1 - Math.abs(elapsed - 65) / (elapsed < 65 ? 65 : 340)) ** 2
  const opacity = Math.min(1, age / 110, Math.max(0, 1 - elapsed / 390))
  const t = Math.min(1, age / duration)
  const head = point(t, phase, origin, height, lean)
  let trail = `M${head.x} ${head.y}`
  let sparks = ''
  for (let i = 1; i <= 16; i++) {
    const past = (age - i * 30) / duration
    if (past < 0 || past > 1) continue
    const { x, y } = point(past, phase, origin, height, lean)
    if (i <= 8) trail += `L${x} ${y}`
    if (i % 2 === 0) {
      const drift = Math.sin(phase + i * 4.1) * i * 0.32
      sparks += `M${(x + drift).toFixed(1)} ${(y + i * 0.43).toFixed(1)}v0.5`
    }
  }
  return {
    cx: head.x,
    cy: head.y,
    trail,
    sparks: sparks || 'M0 0',
    opacity,
    flash,
    embers: Math.min(1, age / 200, 1 - elapsed / 620),
    reflection: `M${origin - 3} 245h6m-8 4h4m2 0h3m-6 5h5m-12 6h9m-5 7h7`
  }
}
