/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析范围、股息与筛选
 */
jest.mock('@stores', () => ({ tinygrailStore: {} }))
jest.mock('@constants', () => ({
  ...jest.requireActual<typeof import('@constants/model/tinygrail')>('@constants/model/tinygrail'),
  M: 10000
}))
jest.mock('@utils', () => ({
  decimal: String,
  formatNumber: String,
  throttle: (fn: () => void) => fn,
  toFixed: (n: number, digits: number) => n.toFixed(digits)
}))

import { holdingValue, mergeHoldings, summarizeHoldings, validMetric } from '../utils'

const stock = {
  id: 1,
  name: '角色 #1',
  icon: 'icon',
  state: 10,
  sacrifices: 500,
  current: 12,
  rank: 401,
  rate: 2,
  total: 180,
  change: 15,
  marketValue: 2160,
  bonus: 5,
  fluctuation: -0.025
}
const temple = {
  id: 1,
  cover: 'cover',
  assets: 3,
  sacrifices: 600,
  rank: 401,
  rate: 2,
  level: 3,
  cLevel: 1,
  refine: 1
}
const holdings = mergeHoldings([stock], [temple])
const [item] = holdings

describe('资产分析', () => {
  it('合并同角色后只计现存固定资产，不把献祭上限算入流动股', () => {
    expect(holdings).toHaveLength(1)
    expect(holdingValue(item, 'mono', 'amount')).toBe(10)
    expect(holdingValue(item, 'temple', 'amount')).toBe(3)
    expect(holdingValue(item, 'all', 'amount')).toBe(13)
    expect(holdingValue(item, 'mono', 'value')).toBe(120)
    expect(holdingValue(item, 'temple', 'value')).toBe(18)
    expect(holdingValue(item, 'all', 'value')).toBe(138)
  })

  it('周股息分别计算流通和精炼圣殿，合并股息按股数加权', () => {
    expect(holdingValue(item, 'mono', 'rateWeek')).toBe(20)
    expect(holdingValue(item, 'temple', 'rateWeek')).toBe(10)
    expect(holdingValue(item, 'all', 'rateWeek')).toBe(30)
    expect(holdingValue(item, 'all', 'rate')).toBeCloseTo(30 / 13)
    const [outside] = mergeHoldings([], [{ ...temple, rank: 501, stars: 3 }])
    expect(holdingValue(outside, 'all', 'rateWeek')).toBe(18)
  })

  it('无流动股不参与流动股行情，零固定资产不产生圣殿图块', () => {
    const list = mergeHoldings([{ ...stock, state: 0 }], [{ ...temple, assets: 0 }])
    expect(summarizeHoldings(list, 'mono', 'current', [], false).nodes).toEqual([])
    expect(summarizeHoldings(list, 'temple', 'amount', [], false).nodes).toEqual([])
  })

  it('缺价时不虚构估值，低持仓筛选不排除未知价格', () => {
    const list = mergeHoldings([], [temple])
    expect(summarizeHoldings(list, 'all', 'value', [], false)).toMatchObject({ total: 0, missing: 1 })
    expect(summarizeHoldings(list, 'temple', 'amount', [], true)).toMatchObject({
      total: 3,
      lowCount: 0,
      missing: 1,
      nodes: [{ avatar: 'cover', valueText: '3股' }]
    })
  })

  it('筛选按当前范围估值，手动隐藏与低持仓可叠加', () => {
    const list = mergeHoldings([stock, { ...stock, id: 2 }, { ...stock, id: 3, current: 10 }], [temple])
    expect(summarizeHoldings(list, 'temple', 'amount', [], true).lowCount).toBe(1)
    expect(summarizeHoldings(list, 'all', 'value', [2], true)).toMatchObject({
      total: 238,
      nodes: [{ id: 1, ratio: 138 / 238 }, { id: 3, ratio: 100 / 238 }]
    })
  })

  it('交易行情直接取对应字段，英灵殿和普通用户的涨跌幅单位一致', () => {
    expect(holdingValue(item, 'all', 'market')).toBe(2160)
    expect(holdingValue(item, 'all', 'total')).toBe(180)
    expect(holdingValue(item, 'all', 'current')).toBe(12)
    expect(holdingValue(item, 'all', 'change')).toBe(15)
    expect(holdingValue(item, 'all', 'bonus')).toBe(5)
    const valhall = mergeHoldings([{ ...stock, fluctuation: -2.5 }], [], true)
    for (const list of [holdings, valhall]) {
      expect(summarizeHoldings(list, 'mono', 'fluctuation', [], false).nodes[0]).toMatchObject({
        amount: 2.5,
        valueText: '-2.50%'
      })
    }
  })

  it('圣殿不保留行情指标，非法缓存回退到周股息', () => {
    expect(validMetric('temple', 'market')).toBe('rateWeek')
    expect(validMetric('all', 'market')).toBe('market')
    expect(validMetric('temple', 'amount')).toBe('amount')
    expect(validMetric('mono', 'bad')).toBe('rateWeek')
  })

  it('千个等额持仓保留 16 个图块，其余只进摘要，隐藏后递补', () => {
    const list = mergeHoldings(Array.from({ length: 1000 }, (_, i) => ({ ...stock, id: i + 1 })), [])
    const summary = summarizeHoldings(list, 'mono', 'amount', [1], false)
    expect(summary.nodes).toHaveLength(16)
    expect(summary.nodes[15].id).toBe(17)
    expect(summary.nodes[0].ratio).toBeCloseTo(1 / 999)
    expect(summary.count).toBe(983)
    expect(summary.others).toBe(9830)
    expect(summary.other).toMatchObject({
      id: 'others',
      name: '其他 983 个',
      others: true,
      amount: 9830
    })
  })
})
