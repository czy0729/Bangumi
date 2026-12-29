/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 卡边蒲公英与阵风轨迹
 */
export const FLOWERS = [
  { offset: 10, scale: 1, delay: 0, lean: -0.12, seeds: [0, 1, 2, 3] },
  { offset: 39, scale: 0.68, delay: 140, lean: 0.18, seeds: [0, 1, 2] },
  { offset: -18, scale: 0.55, delay: 420, lean: -0.2, seeds: [0, 1, 2] }
] as const

export function sway(now: number, age: number, pull: number, lean: number) {
  'worklet'
  const breeze = 0.09 * Math.sin(now / 830 + lean * 9) + 0.04 * Math.sin(now / 330)
  const wave = age < 0 ? 0.46 : Math.exp(-age / 520) * (0.46 + 0.37 * Math.sin(age / 115))
  return lean + breeze + Math.max(pull * 0.46, wave)
}

export function flight(now: number, release: number, delay: number, index: number) {
  'worklet'
  const elapsed = now - release - delay
  const gust = release >= 0 && elapsed < 3800
  const calm = release < 0 ? now : now - release - 3800
  const age = gust ? elapsed - 100 - index * 96 : ((calm - delay * 25) % 15000) - 1800
  const duration = gust ? 2400 + index * 250 : 4400
  if ((!gust && index !== 0) || age < 0 || age >= duration) return null

  const p = age / duration
  const phase = p * 8 + index * 2
  const drift = 1 - (1 - p) ** 2
  return {
    start: now - age,
    x: drift * (gust ? 92 + index * 28 : 52) + Math.sin(phase) * 14 * p,
    y: -p * (gust ? 208 - index * 32 : 125) + Math.sin(phase * 1.6) * 9 * p,
    tilt: Math.sin(phase) * 0.64 + (gust ? 0.85 : 0.3) * (1 - p),
    opacity: Math.min(1, p * 14, (1 - p) * 3) * 0.9
  }
}
