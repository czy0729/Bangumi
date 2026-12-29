/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
export function barGeometry(width: number, count: number) {
  const margin = width < 360 ? 8 : width < 600 ? 16 : 24
  const minimum = 48 * count
  const scroll = width < minimum
  const padding = width < minimum + 8 ? 0 : 4
  const bar = Math.min(
    width,
    Math.max(minimum + padding * 2, Math.min(width - margin * 2, 104 * count + 8, 600))
  )
  const cell = scroll ? 48 : (bar - padding * 2) / count
  return { bar, cell, padding, scroll }
}

export function labelLayout(
  cell: number,
  short: boolean,
  scale: number,
  length: number,
  measuredWidth: number = 0,
  measuredHeight: number = 0
) {
  const normalWidth = Math.max(length * 12 * scale, measuredWidth)
  const compact = scale <= 1 && normalWidth > cell - 4
  const fontSize = (compact ? 11 : 12) * scale
  const lineHeight = Math.max(16, Math.ceil(16 * scale))
  const width = compact ? (normalWidth * 11) / 12 : normalWidth
  const single = width > cell - 4
  const horizontal = !single && short && scale <= 1 && cell >= width + 46
  const height = horizontal ? 56 : (single ? 56 : 48) + Math.max(lineHeight, measuredHeight)
  const pill = Math.min(horizontal ? 96 : 56, cell - 8)
  return { fontSize, lineHeight, single, horizontal, height, pill }
}

export function indicatorDuration(delta: number, cell: number, pixel: number) {
  'worklet'
  if (delta < pixel / 2) return 0
  if (delta <= cell + pixel) return 200
  return delta <= cell * 2 + pixel ? 240 : 180
}

export function toolbarGeometry(width: number, left: number, right: number) {
  let margin = width >= 360 ? 16 : width >= 340 ? 12 : 8
  let gap = 8
  const side = Math.max(left, right)
  if (width - 2 * (side + margin + gap) < 96) {
    margin = gap = 4
  }
  const available = width - 2 * (margin + gap)
  const symmetric = available - 2 * side
  const center = Math.min(132, Math.max(96, symmetric >= 96 ? symmetric : available - left - right))
  const content = Math.max(width, center + left + right + 2 * (margin + gap))
  const start = Math.max(
    left + margin + gap,
    Math.min((content - center) / 2, content - right - margin - gap - center)
  )
  return { margin, center, content, start }
}
