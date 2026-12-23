/*
 * @Author: czy0729
 * @Date: 2025-01-16 16:29:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 */
export function keyExtractor(item: any, index: number) {
  return String(item?.id ?? item?.monoId ?? index)
}
