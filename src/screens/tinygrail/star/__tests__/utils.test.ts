/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:10:00
 *
 * 验证通天塔分区归一、网格宽度与持仓映射纯函数
 */
import {
  buildHoldingMap,
  getBandByPageLimit,
  getBandKey,
  getGridCardWidth,
  getGridColumns,
  getPageInset,
  isHolding,
  minStarForce
} from '../utils'
import { BANDS, GRID_GAP } from '../ds'
import { SPACE } from '@tinygrail/ui/theme'

describe('star utils', () => {
  it('getBandByPageLimit 精确匹配分区并兼容遗留 limit=24 与非标页码', () => {
    expect(getBandByPageLimit(1, 24).key).toBe('top24')
    expect(getBandByPageLimit(3, 100).key).toBe('rank300')
    expect(getBandByPageLimit(3, 24).key).toBe('top24')
    expect(getBandByPageLimit(4, 50).key).toBe('rank400')
    expect(getBandByPageLimit(99, 50).key).toBe(BANDS[1].key)
    expect(getBandKey(5, 100)).toBe('rank500')
  })

  it('getGridColumns 按每页数量分档 (24 档 3 列, 100 档 4 列), getPageInset 按屏宽分档', () => {
    expect(getGridColumns(24)).toBe(3)
    expect(getGridColumns(25)).toBe(4)
    expect(getGridColumns(100)).toBe(4)
    expect(getPageInset(359)).toBe(SPACE.block)
    expect(getPageInset(360)).toBe(SPACE.page)
  })

  it('getGridCardWidth 在屏幕与 600 限宽内不溢出列容器', () => {
    const narrowWidth = 320
    const narrowCols = getGridColumns(100)
    expect(
      getGridCardWidth(narrowWidth, narrowCols) * narrowCols +
        GRID_GAP * (narrowCols - 1) +
        getPageInset(narrowWidth) * 2
    ).toBeLessThanOrEqual(narrowWidth)

    const padWidth = 1024
    const padCols = getGridColumns(24)
    expect(
      getGridCardWidth(padWidth, padCols) * padCols +
        GRID_GAP * (padCols - 1) +
        getPageInset(padWidth) * 2
    ).toBeLessThanOrEqual(600)

    expect(getGridCardWidth(375, 0)).toBe(0)
  })

  it('buildHoldingMap 合并流动持股与固定资产并过滤非法 Id', () => {
    const map = buildHoldingMap(
      [
        { id: 1, state: 120 },
        { id: 2, state: 0 },
        { id: 0, state: 99 }
      ],
      [
        { id: 1, sacrifices: 500 },
        { id: 3, sacrifices: 300 },
        { id: 4, sacrifices: 0 }
      ]
    )
    expect(map).toEqual({
      1: { shares: 120, sacrifices: 500 },
      2: { shares: 0, sacrifices: 0 },
      3: { shares: 0, sacrifices: 300 },
      4: { shares: 0, sacrifices: 0 }
    })
    expect(isHolding(map[1])).toBe(true)
    expect(isHolding(map[2])).toBe(false)
    expect(isHolding(map[3])).toBe(true)
    expect(isHolding(map[4])).toBe(false)
    expect(isHolding(undefined)).toBe(false)
  })

  it('minStarForce 只统计正星之力且忽略非法值', () => {
    expect(minStarForce([])).toBe(0)
    expect(
      minStarForce([
        { id: 1, starForces: 0 },
        { id: 2, starForces: 25000 },
        { id: 3, starForces: 80000 },
        { id: 4, starForces: Number.NaN }
      ])
    ).toBe(25000)
  })
})
