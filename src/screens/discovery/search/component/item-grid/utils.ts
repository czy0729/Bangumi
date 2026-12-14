/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索结果网格条目工具
 */

/** 月日补零 */
function pad(value: string) {
  return value.length === 1 ? `0${value}` : value
}

/**
 * 搜索结果 tip 的第一段是发布日期, 提取为 YYYY-MM-DD
 * 支持 `2026年4月12日` / `2026年4月` / `2022-07-08` / `2022-07` / 仅年份, 无日期返回空
 */
export function getAirtime(tip: string) {
  const text = tip.trim()

  const cnDay = /^(\d{4})年(\d{1,2})月(\d{1,2})日/.exec(text)
  if (cnDay) return `${cnDay[1]}-${pad(cnDay[2])}-${pad(cnDay[3])}`

  const cnMonth = /^(\d{4})年(\d{1,2})月/.exec(text)
  if (cnMonth) return `${cnMonth[1]}-${pad(cnMonth[2])}`

  const isoDay = /^\d{4}-\d{2}-\d{2}/.exec(text)
  if (isoDay) return isoDay[0]

  const isoMonth = /^\d{4}-\d{2}(?!\d)/.exec(text)
  if (isoMonth) return isoMonth[0]

  const year = /^(\d{4})(?!\d)/.exec(text)
  if (year) return year[1]

  return ''
}
