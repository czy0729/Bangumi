/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 渐变色解析、色相短路线插值与色标细分
 */
import { ensureCacheLimit } from '@utils/cache'
import { logger } from '@utils/dev'
import {
  CACHE_LIMIT,
  CHROMA_THRESHOLD,
  HUE_DIFF_THRESHOLD,
  SUBDIVISIONS,
  TRANSPARENT_ALPHA
} from './ds'

import type { GradientStops, HSL, RGBA } from './types'

/** 渐变色标缓存, 相同入参返回稳定引用 */
const stopsCache = new Map<string, GradientStops>()

/** 具名颜色 */
const NAMED_COLORS: Record<string, RGBA> = {
  transparent: { r: 0, g: 0, b: 0, a: 0 },
  black: { r: 0, g: 0, b: 0, a: 1 },
  white: { r: 255, g: 255, b: 255, a: 1 }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function round(value: number, digits: number) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function parseChannel(value: string, max: number): number | null {
  if (value.endsWith('%')) {
    const num = parseFloat(value)
    if (Number.isNaN(num)) return null
    return (num / 100) * max
  }

  const num = parseFloat(value)
  return Number.isNaN(num) ? null : num
}

/** 解析颜色字符串为 RGBA, 不支持时返回 null */
export function parseColor(input: string): RGBA | null {
  const value = input.trim().toLowerCase()
  const named = NAMED_COLORS[value]
  if (named) return { ...named }

  if (value.startsWith('#')) {
    const hex = value.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16)
      const g = parseInt(hex[1] + hex[1], 16)
      const b = parseInt(hex[2] + hex[2], 16)
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1
      if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a)) return null
      return { r, g, b, a }
    }

    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16)
      const g = parseInt(hex.slice(2, 4), 16)
      const b = parseInt(hex.slice(4, 6), 16)
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
      if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a)) return null
      return { r, g, b, a }
    }

    return null
  }

  const match = value.match(/^rgba?\(([^)]+)\)$/)
  if (!match) return null

  const parts = match[1].split(/[\s,/]+/).filter(Boolean)
  if (parts.length < 3 || parts.length > 4) return null

  const r = parseChannel(parts[0], 255)
  const g = parseChannel(parts[1], 255)
  const b = parseChannel(parts[2], 255)
  const a = parts.length === 4 ? parseChannel(parts[3], 1) : 1
  if (r === null || g === null || b === null || a === null) return null

  return {
    r: clamp(r, 0, 255),
    g: clamp(g, 0, 255),
    b: clamp(b, 0, 255),
    a: clamp(a, 0, 1)
  }
}

function formatColor({ r, g, b, a }: RGBA): string {
  const red = Math.round(clamp(r, 0, 255))
  const green = Math.round(clamp(g, 0, 255))
  const blue = Math.round(clamp(b, 0, 255))
  return `rgba(${red}, ${green}, ${blue}, ${round(clamp(a, 0, 1), 4)})`
}

function rgbToHsl({ r, g, b }: RGBA): HSL {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4

  return { h: h * 60, s, l }
}

function hueToRgb(p: number, q: number, input: number) {
  let t = input
  if (t < 0) t += 1
  if (t > 1) t -= 1
  if (t < 1 / 6) return p + (q - p) * 6 * t
  if (t < 1 / 2) return q
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
  return p
}

function hslToRgb({ h, s, l }: HSL): { r: number; g: number; b: number } {
  if (s === 0) {
    const value = l * 255
    return { r: value, g: value, b: value }
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const hue = ((((h % 360) + 360) % 360) / 360) as number
  return {
    r: hueToRgb(p, q, hue + 1 / 3) * 255,
    g: hueToRgb(p, q, hue) * 255,
    b: hueToRgb(p, q, hue - 1 / 3) * 255
  }
}

function chroma({ r, g, b }: RGBA) {
  return (Math.max(r, g, b) - Math.min(r, g, b)) / 255
}

function shouldUseHue(from: RGBA, to: RGBA) {
  if (from.a <= TRANSPARENT_ALPHA || to.a <= TRANSPARENT_ALPHA) return false
  if (chroma(from) < CHROMA_THRESHOLD || chroma(to) < CHROMA_THRESHOLD) return false

  const delta = Math.abs(((rgbToHsl(to).h - rgbToHsl(from).h + 540) % 360) - 180)
  return delta >= HUE_DIFF_THRESHOLD
}

function mixLinear(from: RGBA, to: RGBA, t: number): RGBA {
  const a = from.a + (to.a - from.a) * t
  if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 }

  const weightFrom = from.a * (1 - t)
  const weightTo = to.a * t
  return {
    r: (from.r * weightFrom + to.r * weightTo) / a,
    g: (from.g * weightFrom + to.g * weightTo) / a,
    b: (from.b * weightFrom + to.b * weightTo) / a,
    a
  }
}

function mixHue(from: RGBA, to: RGBA, t: number): RGBA {
  const start = rgbToHsl(from)
  const end = rgbToHsl(to)
  const delta = ((end.h - start.h + 540) % 360) - 180
  const rgb = hslToRgb({
    h: start.h + delta * t,
    s: start.s + (end.s - start.s) * t,
    l: start.l + (end.l - start.l) * t
  })
  return {
    r: rgb.r,
    g: rgb.g,
    b: rgb.b,
    a: from.a + (to.a - from.a) * t
  }
}

function resolveStops(
  colors: readonly string[],
  locations: readonly number[] | null,
  hue: boolean
): GradientStops {
  const parsed = colors.map(parseColor)
  const count = colors.length

  // 存在无法解析的颜色时原样透传, 保持调用方原有渲染
  if (parsed.some(color => color === null)) {
    return {
      colors: [...colors] as [string, string, ...string[]],
      locations: locations ? ([...locations] as [number, number, ...number[]]) : null
    }
  }

  let points = colors.map((_, index) => index / (count - 1))
  if (locations) {
    if (isValidLocations(locations, count)) {
      points = [...locations]
    } else {
      warnInvalidLocations(colors, locations)
    }
  }

  const rgbs = parsed as RGBA[]
  const outColors: string[] = []
  const outLocations: number[] = []
  for (let i = 0; i < count - 1; i++) {
    const from = rgbs[i]
    const to = rgbs[i + 1]
    const fromPoint = points[i]
    const toPoint = points[i + 1]
    const useHue = hue && shouldUseHue(from, to)
    for (let step = 0; step < SUBDIVISIONS; step++) {
      const t = step / SUBDIVISIONS
      if (step === 0) {
        outColors.push(colors[i])
      } else {
        outColors.push(formatColor(useHue ? mixHue(from, to, t) : mixLinear(from, to, t)))
      }
      outLocations.push(fromPoint + (toPoint - fromPoint) * t)
    }
  }
  outColors.push(colors[count - 1])
  outLocations.push(points[count - 1])

  return {
    colors: outColors as [string, string, ...string[]],
    locations: outLocations as [number, number, ...number[]]
  }
}

function isValidLocations(
  locations: readonly number[] | null | undefined,
  count: number
): locations is readonly number[] {
  return (
    !!locations &&
    locations.length === count &&
    locations.every(
      (point, index) =>
        Number.isFinite(point) &&
        point >= 0 &&
        point <= 1 &&
        (index === 0 || point > locations[index - 1])
    )
  )
}

function warnInvalidLocations(colors: readonly string[], locations: readonly number[]) {
  if (!__DEV__) return

  logger.warn(
    'LinearGradient',
    'locations 需与 colors 等长、严格递增且位于 0~1, 已回退为均分',
    colors,
    locations
  )
}

/** 计算渐变最终色标: 细分每段颜色并自动选择色相短路线或线性插值 */
export function getGradientStops(
  colors: readonly string[],
  locations?: readonly number[] | null,
  hue: boolean = true,
  rawStops: boolean = false
): GradientStops {
  const single = colors.length < 2
  const raw = rawStops && !single
  const key = single
    ? `single|${colors[0] ?? ''}|${locations ? locations.join(',') : ''}`
    : `${raw ? 'raw' : hue ? 1 : 0}|${colors.join('|')}|${locations ? locations.join(',') : ''}`
  const cached = stopsCache.get(key)
  if (cached) return cached

  let stops: GradientStops
  if (raw) {
    const validLocations = isValidLocations(locations, colors.length)
    if (locations && !validLocations) warnInvalidLocations(colors, locations)
    stops = {
      colors: [...colors] as GradientStops['colors'],
      locations: validLocations ? ([...locations] as GradientStops['locations']) : null
    }
  } else if (single) {
    const color = colors[0] ?? 'transparent'
    const validLocations = isValidLocations(locations, 2)
    if (locations && !validLocations) warnInvalidLocations(colors, locations)
    stops = {
      colors: [color, color],
      locations: validLocations ? [locations[0], locations[1]] : [0, 1]
    }
  } else {
    stops = resolveStops(colors, locations ?? null, hue)
  }

  stopsCache.set(key, stops)
  ensureCacheLimit(stopsCache, CACHE_LIMIT)
  return stops
}
