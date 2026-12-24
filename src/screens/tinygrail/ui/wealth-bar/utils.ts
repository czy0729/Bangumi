/*
 * @Author: czy0729
 * @Date: 2026-12-25 02:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 02:00:00
 *
 * 多段构成条整数像素分配
 */

/**
 * 按分项数值比例把总像素分给各段, 每段保底整数 minPx (目标宽不足时自动降为均分保底), 总和严格等于目标整数像素
 */
export function allocateWidths(values: number[], totalPx: number, minPx: number): number[] {
  const target = Math.max(0, Math.round(totalPx))
  const clean = values.map(v => (Number.isFinite(v) && v > 0 ? v : 0))
  const n = clean.length
  if (!n) return []
  if (target <= 0) return clean.map(() => 0)

  const min = Math.min(Math.max(0, Math.floor(minPx)), Math.floor(target / n))
  const widths = clean.map(() => 0)
  let active = clean.map((_, i) => i).filter(i => clean[i] > 0)
  if (!active.length) active = clean.map((_, i) => i)
  let remaining = target
  let remainingValue = active.reduce((acc, i) => acc + clean[i], 0)

  while (active.length) {
    const under = active.filter(
      i => remainingValue <= 0 || (remaining * clean[i]) / remainingValue < min
    )
    if (!under.length) {
      for (const i of active) widths[i] = (remaining * clean[i]) / remainingValue
      break
    }
    for (const i of under) widths[i] = min
    const underSet = new Set(under)
    active = active.filter(i => !underSet.has(i))
    remaining -= under.length * min
    remainingValue = active.reduce((acc, i) => acc + clean[i], 0)
    if (remaining <= 0 || remainingValue <= 0) {
      for (const i of active) widths[i] = 0
      break
    }
  }

  const floors = widths.map(w => Math.floor(w))
  let left = target - floors.reduce((a, b) => a + b, 0)
  const order = widths
    .map((w, i) => ({ i, frac: w - floors[i] }))
    .sort((a, b) => b.frac - a.frac)
  for (const item of order) {
    if (left <= 0) break
    floors[item.i] += 1
    left -= 1
  }
  return floors
}
