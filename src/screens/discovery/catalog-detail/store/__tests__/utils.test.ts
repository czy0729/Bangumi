/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 01:24:32
 *
 * 验证目录详情列表的排序、评分补全与类型文本互转:
 * 排序不修改入参; 评分补全在值无变化时保持数组引用稳定
 */
jest.mock('@stores', () => ({
  subjectStore: {
    ratingScore: jest.fn(),
    ratingRank: jest.fn(),
    ratingTotal: jest.fn()
  }
}))

// 只提供被测模块用到的导出, 且都接真实实现: 日期解析与比较规则不在测试里重造
jest.mock('@utils', () => {
  const { asc, desc } = jest.requireActual('@utils/utils/sort')
  const { getTimestamp } = jest.requireActual('@utils/thirdParty/date')

  return { asc, desc, getTimestamp }
})

import { subjectStore } from '@stores'
import {
  enrichListWithScore,
  parseTypeText,
  sortByScore,
  sortByTimestamp,
  sortByTotal,
  toTypeText
} from '../utils'

import type { ListItem } from '../../types'

const mockRatingScore = subjectStore.ratingScore as jest.Mock
const mockRatingRank = subjectStore.ratingRank as jest.Mock
const mockRatingTotal = subjectStore.ratingTotal as jest.Mock

/** 构造列表条目 */
function item(partial: Record<string, unknown> = {}): ListItem {
  return {
    id: 1,
    image: '',
    title: 'Title',
    type: '动画',
    info: '',
    ...partial
  } as unknown as ListItem
}

beforeEach(() => {
  mockRatingScore.mockReset()
  mockRatingRank.mockReset()
  mockRatingTotal.mockReset()
})

describe('sortByTimestamp', () => {
  it('按时间倒序且不修改入参', () => {
    const list = [
      item({ id: 1, info: '2011-01-28' }),
      item({ id: 2, info: '2025年9月26日' }),
      item({ id: 3, info: '2023-01-01' })
    ]
    const result = sortByTimestamp(list)

    expect(result.map(({ id }) => id)).toEqual([2, 3, 1])
    expect(result).not.toBe(list)
    expect(list.map(({ id }) => id)).toEqual([1, 2, 3])
  })

  it('多个日期只取第一个, 并忽略括号备注', () => {
    const list = [
      item({ id: 1, info: '2025年9月26日(周五)、2024年1月1日' }),
      item({ id: 2, info: '2024年6月1日' })
    ]

    // 若错误地取了第二个日期 (2024-01-01), 顺序会与现在相反
    expect(sortByTimestamp(list).map(({ id }) => id)).toEqual([1, 2])
  })

  it('括号内的日期不参与解析', () => {
    const list = [
      item({ id: 1, info: '（2024年1月1日）2025年9月26日' }),
      item({ id: 2, info: '2024年6月1日' })
    ]

    // 剥离括号后取 2025-09-26, 未剥离会误取括号内的 2024-01-01
    expect(sortByTimestamp(list).map(({ id }) => id)).toEqual([1, 2])
  })

  it('ISO 与仅年份格式都能解析', () => {
    const list = [item({ id: 1, info: '2013-3-31' }), item({ id: 2, info: '2023' })]

    expect(sortByTimestamp(list).map(({ id }) => id)).toEqual([2, 1])
  })

  it('重复 id 的条目按各自时间排序', () => {
    const list = [item({ id: 1, info: '2011-01-28' }), item({ id: 1, info: '2025-09-26' })]

    // 现状用 Map 按 item.id 缓存时间戳, 同 id 后者覆盖前者, 排序结果与真实时间无关
    expect(sortByTimestamp(list).map(({ info }) => info)).toEqual(['2025-09-26', '2011-01-28'])
  })

  it('空列表返回空数组', () => {
    expect(sortByTimestamp([])).toEqual([])
  })
})

describe('sortByScore', () => {
  it('有排名时按排名升序', () => {
    const list = [item({ id: 1, rank: 30 }), item({ id: 2, rank: 10 })]
    expect(sortByScore(list).map(({ id }) => id)).toEqual([2, 1])
  })

  it('无评分数据条目固定排在末尾', () => {
    const list = [item({ id: 1, score: 9 }), item({ id: 2, rank: 50 }), item({ id: 3 })]
    expect(sortByScore(list).map(({ id }) => id)).toEqual([2, 1, 3])
  })

  it('都无排名时按分数降序', () => {
    const list = [item({ id: 1, score: '7.5' }), item({ id: 2, score: '8.5' })]
    expect(sortByScore(list).map(({ id }) => id)).toEqual([2, 1])
  })

  it('rank 为字符串时按数值比较', () => {
    const list = [item({ id: 1, rank: '10' }), item({ id: 2, rank: '2' })]
    expect(sortByScore(list).map(({ id }) => id)).toEqual([2, 1])
  })

  it('rank 相同且两侧都无 score 时保持原序', () => {
    const list = [item({ id: 1, rank: 5 }), item({ id: 2, rank: 5 })]
    expect(sortByScore(list).map(({ id }) => id)).toEqual([1, 2])
  })

  it('不修改入参', () => {
    const list = [item({ id: 1, rank: 30 }), item({ id: 2, rank: 10 })]
    sortByScore(list)
    expect(list.map(({ id }) => id)).toEqual([1, 2])
  })
})

describe('sortByTotal', () => {
  it('按评分人数降序, 缺失按 0', () => {
    const list = [item({ id: 1 }), item({ id: 2, total: 100 }), item({ id: 3, total: 10 })]
    expect(sortByTotal(list).map(({ id }) => id)).toEqual([2, 3, 1])
  })
})

describe('enrichListWithScore', () => {
  it('值无变化时返回原数组引用', () => {
    mockRatingScore.mockReturnValue(8.1)
    mockRatingRank.mockReturnValue(10)
    mockRatingTotal.mockReturnValue(100)

    const list = [item({ id: 1, score: 8.1, rank: 10, total: 100 })]
    expect(enrichListWithScore(list)).toBe(list)
  })

  it('按条目 id 取评分, 值变化时补全字段并返回新数组', () => {
    mockRatingScore.mockImplementation((id: number) => ({ 1: 8.2, 2: 9.9 }[id]))
    mockRatingRank.mockImplementation((id: number) => ({ 1: 11, 2: 22 }[id]))
    mockRatingTotal.mockImplementation((id: number) => ({ 1: 101, 2: 202 }[id]))

    const list = [item({ id: 1 }), item({ id: 2 })]
    const result = enrichListWithScore(list)

    expect(mockRatingScore).toHaveBeenNthCalledWith(1, 1)
    expect(mockRatingScore).toHaveBeenNthCalledWith(2, 2)
    expect(result).not.toBe(list)
    expect(result.map(({ score }) => score)).toEqual([8.2, 9.9])
    expect(result.map(({ rank }) => rank)).toEqual([11, 22])
    expect(result.map(({ total }) => total)).toEqual([101, 202])
  })

  it('只有 total 变化时也返回新数组', () => {
    mockRatingScore.mockReturnValue(8.1)
    mockRatingRank.mockReturnValue(10)
    mockRatingTotal.mockReturnValue(999)

    const list = [item({ id: 1, score: 8.1, rank: 10, total: 100 })]
    const result = enrichListWithScore(list)

    expect(result).not.toBe(list)
    expect(result[0].total).toBe(999)
  })

  it('列表含空项时不崩, 并原样保留', () => {
    mockRatingScore.mockReturnValue(0)
    mockRatingRank.mockReturnValue(0)
    mockRatingTotal.mockReturnValue(0)

    const list = [null, item({ id: 1, score: 0, rank: 0, total: 0 })] as unknown as ListItem[]
    const result = enrichListWithScore(list)

    expect(result[0]).toBeNull()
    expect(result).toBe(list)
  })
})

describe('toTypeText / parseTypeText', () => {
  it('拼接格式为「标题 计数」', () => {
    expect(toTypeText('动画', 12)).toBe('动画 12')
  })

  it('解析取空格前的标题', () => {
    expect(parseTypeText('动画 12')).toBe('动画')
    expect(parseTypeText('动画')).toBe('动画')
  })

  it('空值解析为空串', () => {
    expect(parseTypeText('')).toBe('')
  })
})
