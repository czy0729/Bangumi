/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 圣殿精炼报价、风险校验与记录展示
 */
import type {
  RefineHistoryRow,
  RefineMode,
  RefinePanel,
  RefineRequest
} from '@stores/tinygrail/types'

export const TABS = ['精炼', '规则', '记录'] as const
export const MODES = ['普通', '稳固', '极限'] as const
export const RESULTS = ['奇迹', '成功', '停滞', '受损', '崩坏'] as const
export const CHANGES = ['+2', '+1', '不变', '−1', '归零'] as const
export const STATES = ['神眷', '顺势', '领悟', '逆境', '余烬'] as const
export const COLORS = ['#9471d5', '#269d91', '#91a4b9', '#df983e', '#de6276'] as const

export function amount(value: number | string) {
  const [integer, fraction] = String(value).split('.')
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? `.${fraction}` : '')
}

export function fee(cost: number) {
  return cost ? `${amount(cost)} cc` : '超出上限'
}

export function effect(previous: RefinePanel['Previous']) {
  return STATES[Number(previous ?? -1)] || '初始'
}

export function historyOdds(odds: string) {
  return odds
    .split(',')
    .map((value, i) => `${RESULTS[i]}${value}%`)
    .join(' / ')
}

export function historyChange(row: RefineHistoryRow) {
  return `${RESULTS[row.Outcome]} +${row.PreviousLevel} → +${row.FinalLevel}`
}

export function getRefineAction(panel: RefinePanel, mode: RefineMode, confirming: boolean) {
  const option = panel.Options.find(item => item.Mode === mode)
  let blocked = ''
  if (panel.Assets < 2500 || panel.Sacrifices < 2500) {
    blocked = '固定资产和献祭量均需达到 2,500 股'
  } else if (!option?.Cost) {
    blocked = '费用超出上限'
  } else if (panel.Balance < option.Cost) {
    blocked = '余额不足'
  }

  const review = !confirming && (panel.Legacy || panel.Refine >= 10 || mode === 2)
  const request: RefineRequest | null =
    blocked || review
      ? null
      : {
          Mode: mode,
          Quote: panel.Quote,
          AcceptLegacyRisk: panel.Legacy && confirming
        }
  return { option, blocked, review, request }
}
