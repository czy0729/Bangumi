/*
 * @Author: czy0729
 * @Date: 2026-12-14 01:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 01:50:00
 *
 * 条目页面 store 数组工具
 */

/** 取数组最大值的索引，全 0 或空数组返回 -1 */
export function findMaxIndex(arr: number[]): number {
  if (!arr.length || arr.every(num => num === 0)) return -1
  return arr.indexOf(Math.max(...arr))
}
