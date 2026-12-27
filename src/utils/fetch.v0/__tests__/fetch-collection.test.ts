/*
 * @Author: czy0729
 * @Date: 2026-09-17 20:41:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * fetchCollectionV0 的两个语义必须解耦:
 *  - _loaded 是缓存新鲜度时间戳, 语义与历史一致 (无论成败都是本次请求时间), 持久化后决定 6 天全量刷新
 *  - _ok 是本次响应是否有效 (拿到过数组, 空数组也算成功), 用于区分「确实没有在看收藏」与「请求失败 / 授权过期」
 *
 * 曾经上层只能靠「列表为空」猜测授权过期, 于是 0 在看用户每次冷启动都重新授权
 */
jest.mock('@utils', () => ({
  getTimestamp: () => 1700000000
}))

jest.mock('../utils', () => ({
  request: jest.fn()
}))

const mockSystem = { advance: false }
jest.mock('../../async', () => ({
  syncSystemStore: () => mockSystem
}))

import {
  fetchCollectionSingleV0,
  fetchCollectionV0,
  fetchSubjectV0,
  fetchUserProgressV0
} from '../index'
import { request } from '../utils'

const mockRequest = request as jest.Mock

/** 构造一条 v0 收藏项 */
function makeItem(subjectId: number) {
  return {
    subject_id: subjectId,
    subject_type: 2,
    ep_status: 1,
    vol_status: 0,
    updated_at: '2024-01-01T00:00:00+08:00',
    subject: {
      id: subjectId,
      name: 'name',
      name_cn: '中文名',
      eps: 12,
      total_episodes: 12,
      date: '2024-01-01',
      images: {},
      collection: {}
    }
  }
}

beforeEach(() => {
  mockSystem.advance = false
  mockRequest.mockReset()
})

describe('fetchCollectionV0', () => {
  it('响应体没有 data (授权过期): _ok 为 false, _loaded 不受影响', async () => {
    mockRequest.mockResolvedValue({ error: 'invalid_token' })

    const result = await fetchCollectionV0('test')

    expect(result.list).toEqual([])
    expect(result._ok).toBe(false)
    expect(result._loaded).toBe(1700000000)
  })

  it('请求抛错: _ok 为 false, _loaded 不受影响', async () => {
    mockRequest.mockRejectedValue(new Error('network'))

    const result = await fetchCollectionV0('test')

    expect(result.list).toEqual([])
    expect(result._ok).toBe(false)
    expect(result._loaded).toBe(1700000000)
  })

  it('成功但没有收藏: _ok 为 true, list 为空', async () => {
    mockRequest.mockResolvedValue({
      data: [],
      total: 0
    })

    const result = await fetchCollectionV0('test')

    expect(result.list).toEqual([])
    expect(result._ok).toBe(true)
    expect(result._loaded).toBe(1700000000)
  })

  it('成功且有收藏: _ok 为 true, list 有数据', async () => {
    // 第一个请求是动画分类, 其余类型返回空
    mockRequest
      .mockResolvedValueOnce({
        data: [makeItem(1)],
        total: 1
      })
      .mockResolvedValue({
        data: [],
        total: 0
      })

    const result = await fetchCollectionV0('test')

    expect(result.list).toHaveLength(1)
    expect(result.list[0].subject_id).toBe(1)
    expect(result._ok).toBe(true)
    expect(result._loaded).toBe(1700000000)
  })

  it('部分类型失败但有一个成功: _ok 仍为 true (只判授权是否有效), 失败类型单独记录', async () => {
    mockRequest
      .mockResolvedValueOnce({
        data: [],
        total: 0
      })
      .mockResolvedValue({})

    const result = await fetchCollectionV0('test')

    expect(result._ok).toBe(true)
    expect(result._failedTypes).toEqual(['1', '6'])
  })

  it('逐页传递配置, 正常返回的 invalid_token 错误体也报告给 onError', async () => {
    const config = { auth: true, onError: jest.fn() }
    mockRequest.mockResolvedValue({ error: 'invalid_token', data: [], total: 0 })
    const result = await fetchCollectionV0('test', ['anime'], '3', config)
    expect(mockRequest).toHaveBeenCalledWith(expect.any(String), null, config)
    expect(config.onError).toHaveBeenCalledWith(new Error('invalid_token'))
    expect(result).toMatchObject({ _ok: false, _failedTypes: ['2'] })
  })

  it.each([
    { data: [], total: 1 },
    { data: [], total: -1 },
    { data: [] },
    { data: [], total: 0, offset: 100 },
    { data: [null, {}], total: 2 },
    { data: [{ ...makeItem(1), subject_id: 2 }], total: 1 },
    { data: [{ ...makeItem(1), subject_type: 6 }], total: 1 }
  ])('空页矛盾或全部条目无效时标记失败: %j', async body => {
    mockRequest.mockResolvedValue(body)
    expect(await fetchCollectionV0('test', ['anime'])).toMatchObject({
      list: [],
      _ok: false,
      _failedTypes: ['2']
    })
  })

  it('坏条目、重复条目和其他类型请求异常不截断后续有效条目', async () => {
    mockRequest
      .mockResolvedValueOnce({ data: [makeItem(1), null, makeItem(1), makeItem(2)], total: 4 })
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({ data: [{ ...makeItem(3), subject_type: 6 }], total: 1 })
    const result = await fetchCollectionV0('test')
    expect(result.list.map(item => item.subject_id)).toEqual([1, 2, 3])
    expect(result).toMatchObject({ _ok: true, _failedTypes: ['2', '1'] })
  })

  it.each([0, 2, 100])('条目数与 total=%i 不符时只合并有效条目', async total => {
    mockRequest.mockResolvedValue({ data: [makeItem(1)], total })
    const result = await fetchCollectionV0('test', ['anime'])
    expect(result).toMatchObject({ _ok: true, _failedTypes: ['2'] })
    expect(result.list).toHaveLength(1)
  })

  it('跨页总数变化时按不完整处理, 保留两页有效条目', async () => {
    mockSystem.advance = true
    const data = Array.from({ length: 100 }, (_, index) => makeItem(index + 1))
    mockRequest
      .mockResolvedValueOnce({ data, total: 101 })
      .mockResolvedValueOnce({ data: [makeItem(101)], total: 102 })
    const result = await fetchCollectionV0('test', ['anime'])
    expect(result.list).toHaveLength(101)
    expect(result._failedTypes).toEqual(['2'])
  })

  it.each([
    [false, 101, 1, ['2']],
    [true, 101, 2, []],
    [true, 300, 3, []],
    [true, 301, 3, ['2']]
  ] as const)(
    '高级会员=%s, total=%i 按页数上限标记不完整类型',
    async (advance, total, pages, failed) => {
      mockSystem.advance = advance
      const data = Array.from({ length: total }, (_, index) => makeItem(index + 1))
      mockRequest.mockImplementation(async (url: string) => {
        const offset = Number(url.split('offset=')[1])
        return { data: data.slice(offset, offset + 100), total, offset, limit: 100 }
      })
      const result = await fetchCollectionV0('test', ['anime'])
      expect(mockRequest).toHaveBeenCalledTimes(pages)
      expect(result._failedTypes).toEqual(failed)
      expect(result.list).toHaveLength(Math.min(total, pages * 100))
    }
  )
})

describe('fetchCollectionSingleV0', () => {
  it('仅接受请求 id、条目 id 及进度均有效的单条收藏', async () => {
    const item = { ...makeItem(1), type: 3 }
    for (const body of [
      { ...item, error: 'invalid_token' },
      { ...item, subject_id: 2 },
      { ...item, subject: makeItem(2).subject },
      { ...item, type: 0 },
      { ...item, ep_status: -1 },
      { ...item, vol_status: undefined },
      { ...makeItem(2), type: 3 }
    ]) {
      mockRequest.mockResolvedValueOnce(body)
      expect(await fetchCollectionSingleV0('test', '1')).toBeNull()
    }
    mockRequest.mockResolvedValueOnce(item)
    expect(await fetchCollectionSingleV0('test', '1')).toMatchObject({ subject_id: 1, type: 3 })
  })
})

describe('fetchUserProgressV0', () => {
  const data = Array.from({ length: 1301 }, (_, i) => ({
    episode: { id: i + 1, subject_id: 1 },
    type: i % 4
  }))

  it('长篇进度取齐全部分页, 保留未标记章节并归零偏移', async () => {
    mockRequest.mockImplementation(async (url: string) => {
      const offset = Number(url.split('offset=')[1])
      return { data: data.slice(offset, offset + 100), offset, total: data.length, limit: 100 }
    })
    expect(await fetchUserProgressV0('1')).toEqual({ data, total: data.length, offset: 0 })
    expect(mockRequest).toHaveBeenCalledTimes(14)
    expect(mockRequest).toHaveBeenLastCalledWith(
      expect.stringContaining('/1/episodes?limit=100&offset=1300')
    )
  })

  it('合法空进度只请求一页', async () => {
    const empty = { data: [], offset: 0, total: 0 }
    mockRequest.mockResolvedValueOnce(empty)
    expect(await fetchUserProgressV0(1)).toEqual(empty)
    expect(mockRequest).toHaveBeenCalledTimes(1)
  })

  it.each([
    {},
    { error: 'network', data: [data[1]], offset: 1, total: 2 },
    { data: [], offset: 1, total: 2 },
    { data: [data[1]], offset: 0, total: 2 },
    { data: [data[1]], offset: 1, total: 3 },
    { data: [data[0]], offset: 1, total: 2 },
    { data: [{ ...data[1], type: 4 }], offset: 1, total: 2 },
    { data: [{ type: 3, episode: { id: 2, subject_id: 2 } }], offset: 1, total: 2 }
  ])('分页不全、重复或错条目时拒绝整份进度: %j', async body => {
    mockRequest
      .mockResolvedValueOnce({ data: [data[0]], offset: 0, limit: 1, total: 2 })
      .mockResolvedValueOnce(body)
    expect(await fetchUserProgressV0(1)).toBeNull()
    expect(mockRequest).toHaveBeenCalledTimes(2)
  })
})

describe('fetchSubjectV0', () => {
  const config = { url: '/subject/1' }
  it('条目请求失败时不伪造请求 id', async () => {
    mockRequest.mockResolvedValueOnce({ error: 'invalid_token' })
    expect(await fetchSubjectV0(config)).not.toHaveProperty('id')
    expect(mockRequest).toHaveBeenCalledTimes(1)
  })

  it.each([
    [{}, undefined],
    [{ error: 'network', data: [] }, undefined],
    [{ total: 2, data: [{ id: 3, sort: 1 }] }, undefined],
    [{ total: 0, data: [] }, []]
  ])('区分章节请求异常与合法空目录: %j', async (body, expected) => {
    mockRequest.mockResolvedValueOnce({ id: 1, name: '名称' }).mockResolvedValueOnce(body)
    expect(await fetchSubjectV0(config)).toMatchObject({ id: 1, eps: expected })
  })
})
