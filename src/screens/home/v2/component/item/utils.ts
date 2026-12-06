/*
 * @Author: czy0729
 * @Date: 2026-07-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 19:00:00
 */
import { systemStore } from '@stores'
import { SEASON_LABELS } from './ds'

import type { Ep } from '@stores/subject/types'

/**
 * 按本地日期解析 YYYY-MM-DD, 不能用 new Date() (会按 UTC 零点解析)
 *
 * @param allowPartial 允许 YYYY-MM / YYYY, 缺月缺日按 1 补 (放送日期存在这两种形态)
 */
function parseLocalDate(value: string, allowPartial: boolean = false): number {
  const [y, rawMonth, rawDay] = String(value)
    .split('-')
    .map(item => Number(item))
  const m = rawMonth || (allowPartial ? 1 : NaN)
  const d = rawDay || (allowPartial ? 1 : NaN)
  if (!y || !m || !d) return NaN

  const date = new Date(y, m - 1, d)
  if (isNaN(date.getTime()) || date.getMonth() !== m - 1) return NaN

  return date.getTime()
}

/** 本地零点时间戳 */
function localDayStart(time: number): number {
  const date = new Date(time)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

/** 根据放送日期计算所属季度（分界线前 10 天归入下季） */
export function calcSeason(airDate: string) {
  const time = parseLocalDate(airDate, true)
  if (isNaN(time)) return { year: 0, quarter: 1 }

  const d = new Date(time)
  let year = d.getFullYear()
  const month = d.getMonth() + 1
  const day = d.getDate()
  let adj = month
  if (day >= 22 && month % 3 === 0) adj = month + 1
  if (adj > 12) {
    adj -= 12
    year += 1
  }
  const quarter = Math.ceil(adj / 3)
  return { year, quarter }
}

/** 组装左侧文本：季度/未看集数/下沉状态 */
export function getLeftText(
  seasonYear: number,
  quarter: number,
  airedUnwatched: number,
  hasNewEp: boolean,
  typeCn?: string
) {
  if (seasonYear <= 0) return ''
  const isAnime = typeCn === '动画'
  // 非动画年份带「年」
  let text = isAnime ? `${seasonYear} ${SEASON_LABELS[quarter - 1]}` : `${seasonYear} 年`
  if (airedUnwatched > 0) text += ` · ${airedUnwatched} 集未看`
  if (isAnime && systemStore.setting.homeSortSink && !hasNewEp) text += ` · 已下沉`
  return text
}

/** 获取下一集信息或「完结」 */
export function getNextInfo(eps: Ep[], showSplit: boolean = true) {
  if (!eps.length) return ''

  const today = localDayStart(Date.now())
  const nextEp = eps.find(ep => {
    if (!ep.airdate) return false

    // 按本地日历日比较: 当天开播算未开播, 前一天已播的集数不再返回
    const time = parseLocalDate(ep.airdate)
    return !isNaN(time) && time >= today
  })
  if (!nextEp?.airdate) return '完结'

  const nextTime = parseLocalDate(nextEp.airdate)
  if (isNaN(nextTime)) return ''
  const days = Math.round((nextTime - today) / 86400000)
  let info = `ep${nextEp.sort}${showSplit ? ' · ' : ' '}${String(nextEp.airdate).slice(2)}`
  if (days > 0) info += ` (${days} 天后)`
  return info
}
