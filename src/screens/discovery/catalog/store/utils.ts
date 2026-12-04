/*
 * @Author: czy0729
 * @Date: 2025-11-30 21:53:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 19:40:05
 *
 * 页面工具函数
 */

/** 日期 YYYY-MM-DD → YYYYMMDD 数值, 残缺输入返回 NaN 由调用方跳过 */
export const formatDateToNumber = (dateStr: string) => {
  const [y, m, d] = String(dateStr).split('-')
  if (!y || !m || !d) return NaN

  const mm = m.padStart(2, '0')
  const dd = d.padStart(2, '0')
  return Number(`${y}${mm}${dd}`)
}
