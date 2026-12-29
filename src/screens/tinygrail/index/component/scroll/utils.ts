/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 固定种子的场景散点
 */
export function scatter(count: number, width: number, height: number, seed: number) {
  function next(range: number) {
    seed = (seed * 16807) % 2147483647
    return Math.floor((seed / 2147483647) * range)
  }
  return Array.from({ length: count }, () => [next(width), next(height)] as const)
}
