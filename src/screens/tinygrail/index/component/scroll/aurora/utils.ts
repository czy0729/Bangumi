/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 极光褶皱、山脊反光与浮雪
 */
export const STARS = Array.from({ length: 103 }, (_, i) => {
  const x = (i * 173 + i * i * 7) % 433
  const y = (i * 97 + i * i * 13) % 229
  return `M${x} ${y}h0.2`
}).join('')

export function skyAt(t: number, seed: number, still: boolean) {
  'worklet'
  const period = 26 + seed * 8
  const cycle = Math.floor(t / period)
  const phase = seed * 6.28 + cycle * 2.4
  const start = 11 + 4 * Math.sin(phase)
  const progress = still ? 0 : Math.max(0, Math.min(1, ((t % period) - start) / 10))
  const wave = Math.sin(Math.PI * progress) ** 2
  const x = (Math.cos(phase) < 0 ? 1 - progress : progress) * 552 - 60
  return { x, wave, drift: t * 0.24 + seed * 4 }
}

function curtain(far: boolean) {
  const t = far ? 2 : 0
  let hem = ''
  let rays = ''
  let silk = ''
  for (let i = -4; i <= 124; i++) {
    const u = i * 4 - 24
    const fold = Math.sin(u * 0.046 + t * 1.2 + 1.6 * Math.sin(u * 0.019 - t))
    const px = Math.round((u + 10 * fold) * 10) / 10
    const base = far ? 92 + u * 0.24 : 181 - u * 0.21
    const py = Math.round((base + 24 * Math.sin(u * 0.017 - t * 0.64) + 9 * fold) * 10) / 10
    hem += `${hem ? 'L' : 'M'}${px} ${py}`
    const height = Math.round(54 + 22 * Math.sin(i * 2.32 + t) + 26 * fold)
    const tilt = Math.round((216 - px) * 0.0015 * height)
    const beam = `M${px} ${py}l${tilt} -${height}`
    if (i % 3) rays += beam
    else silk += beam
  }
  return { hem, rays, silk, body: `${hem}L460 -56H-32Z` }
}

export const FAR = curtain(true)
export const NEAR = curtain(false)
export const TILE = 128
const POWDER_GROUPS = 9
const POWDER_FLAKES = 36
export const POWDER_LAYERS = Array.from({ length: POWDER_GROUPS }, (_, layer) => {
  let path = ''
  for (let i = layer; i < POWDER_FLAKES; i += POWDER_GROUPS) {
    const y = 78 + 17 * Math.sin(i * 7.73) - (i % 7) * 4
    path += `M${((i * 137) % 472) - 20} ${Math.round(y)}l1 -0.5`
  }
  return {
    id: `powder-${layer}`,
    path,
    delay: (layer - 4) * 85,
    phase: layer * 0.73,
    drift: 0.68 + ((layer * 5) % 7) * 0.09,
    lift: 0.72 + ((layer * 4) % 7) * 0.085,
    tilt: 0.65 + ((layer * 3) % 7) * 0.1,
    base: 0.28 + ((layer * 7) % 4) * 0.02,
    gain: 0.4 + ((layer * 3) % 5) * 0.04
  }
})

export const SNOW_SPAN = 640

export function snowSheet() {
  const flakes = Array.from({ length: 7 }, (_, i) => ({
    x: 3 + Math.round(Math.random() * 12),
    y: Math.round(((i + 0.1 + Math.random() * 0.8) * SNOW_SPAN) / 7)
  }))
  const path = Array.from({ length: 3 }, (_, n) =>
    flakes.map(({ x, y }) => `M${x} ${y + n * SNOW_SPAN}h0.2`).join('')
  ).join('')
  return { path, speed: 0.013 + Math.random() * 0.008, phase: Math.random() * Math.PI * 2 }
}

export function gustAt(age: number, pull: number) {
  'worklet'
  const lift = age >= 0 && age < 2200 ? Math.sin(Math.PI * (age / 2200) ** 0.65) : 0
  return Math.max(pull * 0.08, lift)
}
