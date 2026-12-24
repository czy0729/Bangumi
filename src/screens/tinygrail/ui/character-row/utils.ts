/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 角色条目的股息分段与排序指标
 */
import { decimal, formatNumber, toFixed } from '@utils'
import {
  calculateRate,
  calculateTempleRate,
  calculateTempleTotalRate,
  calculateTotalRate,
  getCharaItemSortText,
  SORT_CCJZ,
  SORT_DQJ,
  SORT_DQZD,
  SORT_FHL,
  SORT_GDZC,
  SORT_GX,
  SORT_HFSJ,
  SORT_HJGX,
  SORT_HYD,
  SORT_JLDJ,
  SORT_PM,
  SORT_SCJ,
  SORT_SDGX,
  SORT_SDZGX,
  SORT_SSD,
  SORT_SSGX,
  SORT_SSSJ,
  SORT_SYZC,
  SORT_WZD,
  SORT_XJB,
  SORT_XX,
  SORT_XZL,
  SORT_ZHXZL,
  tinygrailLastDate
} from '@tinygrail/_/utils'

import type { Props } from './types'

function dividend({ rank, rate, stars }: Props) {
  if (stars == null && !(rank > 0 && rank <= 500 && rate > 0)) return '—'
  return toFixed(calculateRate(rate, rank, stars), 1)
}

/** 仅在排序依据没有直接显示时，前置对应的数值。 */
export function metric(item: Props) {
  const {
    assets,
    cLevel,
    current,
    fluctuation,
    lastOrder,
    level,
    listedDate,
    marketValue,
    rank,
    rate,
    refine,
    sacrifices,
    sort,
    starForces,
    stars,
    state,
    total,
    userStarForces
  } = item
  switch (sort) {
    case SORT_XX.value:
      return `${stars ?? '—'} 星`
    case SORT_XZL.value:
      return `星之力 ${starForces == null ? '—' : formatNumber(starForces, 0)}`
    case SORT_ZHXZL.value:
      return `转化星之力 ${userStarForces == null ? '—' : formatNumber(userStarForces, 0)}`
    case SORT_JLDJ.value:
      return `精炼 ${refine == null ? '—' : formatNumber(refine, 0)}`
    case SORT_CCJZ.value:
      return `持仓价值 ${
        state == null && current == null ? '—' : decimal((state || 0) * (current || 0))
      }`
    case SORT_GDZC.value:
      return `固定资产 ${sacrifices == null ? '—' : decimal(sacrifices)}`
    case SORT_SYZC.value:
      return `剩余资产 ${assets == null ? '—' : decimal(assets)}`
    case SORT_SDGX.value:
      return `圣殿股息 ${
        rate == null
          ? '—'
          : toFixed(calculateTempleRate(rate, rank, stars, cLevel || level, refine), 1)
      }`
    case SORT_SDZGX.value:
      return `圣殿总股息 ${decimal(calculateTempleTotalRate(item))}`
    case SORT_HJGX.value:
      return `合计股息 ${decimal(calculateTotalRate(item) + calculateTempleTotalRate(item))}`
    case SORT_SSD.value:
      return `受损度 ${
        sacrifices == null && assets == null
          ? '—'
          : formatNumber((sacrifices || 0) - (assets || 0), 0)
      }`
    case SORT_WZD.value:
      return `完整度 ${!sacrifices ? '—' : `${toFixed(((assets || 0) / sacrifices) * 100, 1)}%`}`
    case SORT_HFSJ.value: {
      if (!(Number(refine) >= 10)) return '恢复时间 —'
      const remain = (sacrifices || 0) - (assets || 0)
      return remain <= 0
        ? '恢复时间 已满'
        : `恢复时间 ${Math.max(1, Math.ceil(remain / Number(refine)))} 天`
    }
    case SORT_DQZD.value: {
      if (fluctuation == null) return '涨跌 —'
      const value = Number(fluctuation) || 0
      return `涨跌 ${value > 0 ? '+' : ''}${toFixed(value, 2)}%`
    }
    case SORT_HYD.value:
      return `活跃度 ${lastOrder ? tinygrailLastDate(lastOrder) : '—'}`
    case SORT_SCJ.value:
      return `${SORT_SCJ.label} ${marketValue == null ? '—' : decimal(marketValue)}`
    case SORT_SSSJ.value:
      return `上市 ${listedDate?.split('T')[0] || '—'}`
    case SORT_FHL.value:
      return `流通量 ${total == null ? '—' : formatNumber(total, 0)}`
    case SORT_GX.value:
      return `基本股息 ${rate == null ? '—' : toFixed(rate, 1)}`
    case SORT_SSGX.value:
      return `实际股息 ${dividend(item)}`
    case SORT_XJB.value:
      return !item.current || dividend(item) === '—'
        ? '性价比 —'
        : String(getCharaItemSortText(item))
    case SORT_PM.value:
    case SORT_DQJ.value:
    default:
      return ''
  }
}

export function dividendParts(item: Props, hasMetric: boolean) {
  if (item.sort === SORT_SSGX.value) return null
  const actual = dividend(item)
  const base = item.rate == null ? null : toFixed(item.rate, 1)
  if (actual === '—') return !hasMetric && base != null ? { main: `基本 ${base}` } : null
  const actualText = Number(actual) === 0 ? '—' : `+${actual}`
  if (hasMetric || base == null || base === actual) return { main: actualText }
  return {
    main: Number(base) === 0 ? '—' : `+${base}`,
    sub: Number(actual) === 0 ? '—' : actual
  }
}
