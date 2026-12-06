/*
 * @Author: czy0729
 * @Date: 2026-12-07 16:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 16:00:00
 *
 * 仓库周活跃: 历史快照展开、与最近 52 周合并、participation 补时间戳
 */
import { REPO_WEEKS_HISTORY_START } from '../ds'
import { buildHistoryWeeks, buildWeeks, mergeWeeks } from '../utils'

const DAY = 86400

describe('buildHistoryWeeks', () => {
  it('按 7 天一项从起始周展开', () => {
    expect(buildHistoryWeeks([1, 2])).toEqual([
      { w: REPO_WEEKS_HISTORY_START, c: 1 },
      { w: REPO_WEEKS_HISTORY_START + 7 * DAY, c: 2 }
    ])
  })
})

describe('mergeWeeks', () => {
  it('重叠部分以 recent 为准, 更早的历史保留', () => {
    const history = [
      { w: 100, c: 1 },
      { w: 200, c: 2 }
    ]
    const recent = [
      { w: 200, c: 3 },
      { w: 300, c: 4 }
    ]

    expect(mergeWeeks(history, recent)).toEqual([
      { w: 100, c: 1 },
      { w: 200, c: 3 },
      { w: 300, c: 4 }
    ])
  })

  it('recent 为空时原样返回历史', () => {
    const history = [{ w: 100, c: 1 }]

    expect(mergeWeeks(history, [])).toBe(history)
  })
})

describe('buildWeeks', () => {
  it('相邻项相差 7 天, 最后一项落在 UTC 周日', () => {
    const weeks = buildWeeks([1, 2, 3])

    expect(weeks.map(item => item.c)).toEqual([1, 2, 3])
    expect(weeks[1].w - weeks[0].w).toBe(7 * DAY)
    expect(weeks[2].w - weeks[1].w).toBe(7 * DAY)
    expect(new Date(weeks[2].w * 1000).getUTCDay()).toBe(0)
  })
})
