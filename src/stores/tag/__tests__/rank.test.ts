/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:30:00
 *
 * 排行榜缓存与连续加载
 */
let mockNow = 1000
let mockUser = 1
jest.mock('../../user', () => ({
  get myUserId() {
    return mockUser
  }
}))
jest.mock('@utils/fetch', () => ({ fetchHTML: jest.fn() }))
jest.mock('@utils', () => ({ getTimestamp: () => mockNow, postTask: jest.fn() }))
jest.mock('@utils/thirdParty/date', () => ({ getTimestamp: () => mockNow }))
jest.mock('@utils/storage', () => ({
  getAllKeys: jest.fn(async () => []),
  getStorage: jest.fn(async () => 0),
  setStorage: jest.fn(),
  removeStorage: jest.fn()
}))
jest.mock('@utils/computed-fn', () => ({ computedFn: (fn: unknown) => fn }))
jest.mock(
  '@utils/store',
  () =>
    class {
      state: Record<string, Record<string, unknown>>
      readStorage = jest.fn(async () => true)
      setStorage = jest.fn()
      error = jest.fn()
      setState(patch: Record<string, Record<string, unknown>>) {
        for (const key of Object.keys(patch)) Object.assign(this.state[key], patch[key])
      }
    }
)
jest.mock('@constants', () => ({
  M5: 300,
  LIST_EMPTY: { list: [], _loaded: false, pagination: { page: 0, pageTotal: 0 } },
  HTML_RANK_V2: ({ page }: { page: number }) => `rank/${page}`,
  MODEL_SUBJECT_TYPE: { getLabel: () => 'anime' }
}))
jest.mock('../common', () => ({
  cheerioRank: (html: string) => (html.startsWith('page') ? [{ id: html }] : []),
  isRankComplete: (html: string) => html.startsWith('page') && !html.includes('cut')
}))

import { fetchHTML } from '@utils/fetch'
import { getStorage, setStorage } from '@utils/storage'
import Fetch from '../fetch'

import type { FetchRankArgs } from '../types'

const query: FetchRankArgs = {
  type: 'anime',
  filter: '',
  filterSub: '',
  source: '',
  theme: '',
  tag: '',
  area: '',
  target: '',
  classification: '',
  airtime: '',
  order: 'rank',
  page: 1
}
const request = fetchHTML as jest.Mock
let store: Fetch

beforeEach(() => {
  jest.clearAllMocks()
  mockNow = 1000
  mockUser = 1
  store = new Fetch()
  request.mockReset().mockResolvedValue('page1')
})

it('同页并发共用请求，缓存命中不延长十分钟窗口', async () => {
  await Promise.all([store.fetchRank(query), store.fetchRank(query)])
  mockNow += 599
  await store.fetchRank(query)
  expect(request).toHaveBeenCalledTimes(1)
  mockNow += 1
  await store.fetchRank(query)
  expect(request).toHaveBeenCalledTimes(2)
})

it('等待本地数据读完再判断缓存，命中时不补发请求', async () => {
  await store.fetchRank(query)
  const saved = store.state.rank
  const next = new Fetch()
  const read = jest.spyOn(next, 'readStorage').mockImplementation(async () => {
    await Promise.resolve()
    next.setState({ rank: saved })
    return true as const
  })
  jest.mocked(getStorage).mockResolvedValueOnce(mockNow)
  await Promise.all([next.init('rank'), next.fetchRank(query)])
  expect(read).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledTimes(1)
})

it('账号、页码和每一项筛选独立缓存', async () => {
  const variants: Partial<FetchRankArgs>[] = [
    { type: 'book' },
    { filter: 'tv' },
    { filterSub: 'PC' },
    { source: '原创' },
    { theme: '科幻' },
    { tag: '科幻' },
    { area: '日本' },
    { target: 'BL' },
    { classification: '全年龄' },
    { airtime: '2025-1' },
    { order: 'date' },
    { page: 2 }
  ]
  await store.fetchRank(query)
  for (const patch of variants) await store.fetchRank({ ...query, ...patch })
  await store.fetchRank(query)
  mockUser = 2
  await store.fetchRank(query)
  expect(request).toHaveBeenCalledTimes(variants.length + 2)
})

it('失败和无法解析的页面不冷却，不覆盖旧数据', async () => {
  await store.fetchRank(query)
  mockNow += 600
  request.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('invalid')
  await store.fetchRank(query)
  await store.fetchRank(query)
  expect(store.rank(query)._loaded).toBe(1000)
  expect(setStorage).toHaveBeenCalledTimes(1)
  await store.fetchRank(query)
  expect(request).toHaveBeenCalledTimes(4)
})

it('已确认的空列表可以缓存', async () => {
  request.mockResolvedValue('<ul id="browserItemList"></ul><div id="columnSubjectBrowserB"></div>')
  await store.fetchRank(query)
  expect((await store.fetchRank(query)).list).toEqual([])
  expect(request).toHaveBeenCalledTimes(1)
})

it('到底加载复用单页结果，重复触底不重复追加，下拉刷新绕过缓存', async () => {
  await store.fetchRank(query)
  await store.fetchRankWithoutPagination({ ...query, page: 4 }, true)
  request.mockResolvedValue('page2')
  await Promise.all([
    store.fetchRankWithoutPagination(query),
    store.fetchRankWithoutPagination(query)
  ])
  expect(store.rankWithoutPagination(query).list.map(item => item.id)).toEqual(['page1', 'page2'])
  await store.fetchRank({ ...query, page: 2 })
  expect(request).toHaveBeenCalledTimes(2)
  expect(request).toHaveBeenLastCalledWith({ url: 'rank/2' })
  request.mockResolvedValue('page1-new')
  const result = await store.fetchRankWithoutPagination(query, true, true)
  expect(result.list.map(item => item.id)).toEqual(['page1-new'])
  expect(request).toHaveBeenCalledTimes(3)
})

it('加载更多失败不推进页码，可以重试同一页', async () => {
  await store.fetchRankWithoutPagination(query, true)
  request.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('page2')
  expect((await store.fetchRankWithoutPagination(query)).pagination.page).toBe(1)
  expect((await store.fetchRankWithoutPagination(query)).pagination.page).toBe(2)
  expect(request).toHaveBeenLastCalledWith({ url: 'rank/2' })
})

it('截断页面解析出的不完整列表不缓存也不冷却', async () => {
  await store.fetchRank(query)
  mockNow += 600
  request.mockResolvedValueOnce('page1-cut')
  await store.fetchRank(query)
  expect(store.rank(query)._loaded).toBe(1000)
  expect(setStorage).toHaveBeenCalledTimes(1)
  await store.fetchRank(query)
  expect(request).toHaveBeenCalledTimes(3)
})

it('冷却判断期间切换账号不复用旧账号缓存', async () => {
  await store.fetchRank(query)
  const pending = store.fetchRank(query)
  mockUser = 2
  expect((await pending)._loaded).toBe(false)
  expect(request).toHaveBeenCalledTimes(1)
})

it('保存排行榜缓存时清理旧格式与过期键', async () => {
  await store.fetchRank(query)
  const [oldKey] = Object.keys(store.state.rank)
  store.state.rank['legacy|key'] = store.state.rank[oldKey]
  mockNow += 600
  await store.fetchRank({ ...query, page: 2 })
  const keys = Object.keys(store.state.rank)
  expect(keys).toHaveLength(1)
  expect(JSON.parse(keys[0])).toEqual([1, 'anime', '', '', '', '', '', '', '', '', '', 'rank', 2])
})
