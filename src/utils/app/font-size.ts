/*
 * @Author: czy0729
 * @Date: 2026-11-29 20:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 20:40:00
 *
 * 字号分段适配
 */

/**
 * 按长度降序分段返回字号
 *
 * @param length 文本长度 (字符数或视觉长度)
 * @param steps [阈值, 字号] 分段表, 按阈值降序且末项为兜底
 */
export function getAdaptiveFontSize(length: number, steps: readonly (readonly [number, number])[]) {
  if (!steps.length) return 0

  for (const [threshold, size] of steps) {
    if (length >= threshold) return size
  }
  return steps[steps.length - 1][1]
}
