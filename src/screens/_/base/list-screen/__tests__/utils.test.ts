/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 16:42:32
 *
 * 验证列表页公共逻辑: 标题字号分级、恢复筛选条件的清洗口径、通用列表过滤
 */
jest.mock('@stores', () => ({
  collectionStore: { collect: jest.fn() }
}))

// 接真实字号实现, 避免用 mock 自证
jest.mock('@utils', () => ({
  getAdaptiveFontSize: jest.requireActual('@utils/app/font-size').getAdaptiveFontSize
}))

import { collectionStore } from '@stores'
import { filterList, getTitleSize, sanitizeQuery } from '../utils'

const mockCollect = collectionStore.collect as jest.Mock

/** 二维候选表: 数组维度 tags 跨两组 */
const FILTER_DS = [
  { type: 'sort', data: [['默认', '评分']] },
  {
    type: 'tags',
    data: [
      ['动画', '书籍'],
      ['原创', '漫画']
    ]
  }
] as never

const DEFAULTS = { sort: '默认', tags: ['动画'] as string[] }

beforeEach(() => {
  mockCollect.mockReset()
  mockCollect.mockReturnValue(false)
})

describe('getTitleSize', () => {
  it('13 字以内用最大字号', () => {
    expect(getTitleSize('')).toBe(15)
    expect(getTitleSize('一'.repeat(13))).toBe(15)
  })

  it('14-19 字降一档', () => {
    expect(getTitleSize('一'.repeat(14))).toBe(14)
    expect(getTitleSize('一'.repeat(19))).toBe(14)
  })

  it('20 字及以上用最小字号', () => {
    expect(getTitleSize('一'.repeat(20))).toBe(13)
    expect(getTitleSize('一'.repeat(200))).toBe(13)
  })
})

describe('sanitizeQuery', () => {
  it('非对象入参回落默认值', () => {
    expect(sanitizeQuery(undefined, DEFAULTS, FILTER_DS)).toEqual(DEFAULTS)
    expect(sanitizeQuery('x' as never, DEFAULTS, FILTER_DS)).toEqual(DEFAULTS)
  })

  it('数组维度只保留候选表内出现的项', () => {
    expect(sanitizeQuery({ tags: ['动画', '不存在', '漫画'] }, DEFAULTS, FILTER_DS).tags).toEqual([
      '动画',
      '漫画'
    ])
  })

  it('数组维度类型不对时回落默认值, 且不共享引用', () => {
    const result = sanitizeQuery({ tags: '动画' }, DEFAULTS, FILTER_DS)

    expect(result.tags).toEqual(['动画'])
    expect(result.tags).not.toBe(DEFAULTS.tags)
  })

  it('单值维度非法值回落默认值, 合法值保留', () => {
    expect(sanitizeQuery({ sort: '不存在' }, DEFAULTS, FILTER_DS).sort).toBe('默认')
    expect(sanitizeQuery({ sort: '评分' }, DEFAULTS, FILTER_DS).sort).toBe('评分')
  })

  it('空串表示未筛选, 不回落默认值', () => {
    expect(sanitizeQuery({ sort: '' }, DEFAULTS, FILTER_DS).sort).toBe('')
  })

  it('默认值缺失时保留原值', () => {
    const result = sanitizeQuery({ sort: '不存在' }, {} as Record<string, unknown>, FILTER_DS)

    expect(result.sort).toBe('不存在')
  })

  it('新增筛选项补齐默认值', () => {
    expect(sanitizeQuery({}, DEFAULTS, FILTER_DS)).toEqual(DEFAULTS)
  })

  it('未知键会随 query 保留 (只影响缓存指纹, 不参与命中)', () => {
    const result = sanitizeQuery({ sort: '默认', legacy: 1 }, DEFAULTS, FILTER_DS)

    expect((result as Record<string, unknown>).legacy).toBe(1)
  })
})

describe('filterList', () => {
  const base = {
    subjectId: (index: number) => index + 100,
    advanceLimit: 2
  }

  it('list 非数组时返回空数组', () => {
    expect(filterList({ ...base, list: undefined })).toEqual([])
    expect(filterList({ ...base, list: [] })).toEqual([])
  })

  it('返回新数组, 不修改入参', () => {
    const list = [0, 1, 2]
    const result = filterList({ ...base, list, advance: true })

    expect(result).toEqual(list)
    expect(result).not.toBe(list)
  })

  it('受限用户隐藏 NSFW 条目', () => {
    const list = [0, 1, 2]
    const pick = (index: number) => ({ x: index === 1 ? 1 : 0 })

    expect(filterList({ ...base, list, advance: true, isExtremeLimit: true, pick })).toEqual([0, 2])
  })

  it('未受限时不过滤 NSFW', () => {
    const list = [0, 1]
    const pick = (index: number) => ({ x: index === 1 ? 1 : 0 })

    expect(filterList({ ...base, list, advance: true, pick })).toEqual([0, 1])
  })

  it('收藏筛选为「隐藏」时剔除已收藏条目', () => {
    mockCollect.mockImplementation((id: number) => id === 101)

    expect(
      filterList({ ...base, list: [0, 1, 2], advance: true, query: { collected: '隐藏' } })
    ).toEqual([0, 2])
  })

  it('非会员按上限截断, 会员不截断', () => {
    const list = [0, 1, 2, 3]

    expect(filterList({ ...base, list, advance: false })).toEqual([0, 1])
    expect(filterList({ ...base, list, advance: true })).toEqual([0, 1, 2, 3])
  })
})
