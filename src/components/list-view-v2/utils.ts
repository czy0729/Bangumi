/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 行高与按需补齐的前缀和
 */
import type { ViewStyle } from 'react-native'

export function getPaddingTop(style?: ViewStyle) {
  const top = style?.paddingTop ?? style?.paddingVertical ?? style?.padding ?? 0
  return typeof top === 'number' ? top : undefined
}

export function createRowCache(estimate: number) {
  const heights: number[] = []
  const offsets = [0]

  function resize(rows: number) {
    if (heights.length > rows) heights.length = rows
    if (offsets.length > rows + 1) offsets.length = rows + 1
  }

  function measure(index: number, height: number) {
    if (index < 0 || !Number.isFinite(height) || height <= 0) return false
    if ((heights[index] ?? estimate) === height) return false
    heights[index] = height
    // 第 i 行高度只影响 i + 1 及其后续行的起点。
    if (offsets.length > index + 1) offsets.length = index + 1
    return true
  }

  function layout(index: number, top: number) {
    for (let i = offsets.length; i <= index; i += 1) {
      offsets.push(offsets[i - 1] + (heights[i - 1] ?? estimate))
    }
    return { index, length: heights[index] ?? estimate, offset: top + offsets[index] }
  }

  return { resize, measure, layout }
}
