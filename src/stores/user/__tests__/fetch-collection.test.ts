/*
 * @Author: czy0729
 * @Date: 2026-09-17 20:40:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * userStore.fetchCollection 的落库判据:
 *  - null: 本次没有任何有效响应 (_ok 为 false) 且列表为空, 不覆盖本地缓存
 *  - 合并: 部分类型失败 (_failedTypes) 时补齐本地同类型旧条目, 避免残缺列表整体覆盖
 *  - 对象: 其余情况一律落库, 包含「请求成功但用户确实 0 在看」
 *
 * 本次新增的 _ok 标记用于区分「成功但为空」与「请求失败」, 并参与这里的落库判断
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))

jest.mock('../init', () => ({
  __esModule: true,
  DEFAULT_SCOPE: 'anime',
  LOADED: {},
  NAMESPACE: 'User',
  STATE: {}
}))

jest.mock('../common', () => ({
  cheerioPMDetailV2: jest.fn(),
  cheerioPMParams: jest.fn(),
  cheerioPMV2: jest.fn(),
  cheerioTags: jest.fn(),
  cheerioUserSetting: jest.fn()
}))

jest.mock('@utils', () => ({
  getTimestamp: () => 1700000000,
  sleep: jest.fn(),
  HTMLDecode: (value: string) => value,
  HTMLTrim: (value: string) => value
}))

jest.mock('@utils/fetch', () => ({
  __esModule: true,
  default: jest.fn(),
  fetchHTML: jest.fn()
}))

jest.mock('@utils/fetch.v0', () => ({
  fetchCollectionSingleV0: jest.fn(),
  fetchCollectionV0: jest.fn(),
  fetchUserProgressV0: jest.fn()
}))

jest.mock('@utils/kv', () => ({
  onlines: jest.fn(),
  report: jest.fn()
}))

jest.mock('@utils/request', () => ({ DEFAULT_TIMEOUT: 8000 }))
jest.mock('@constants', () => ({
  API_USER_PROGRESS: () => '/progress',
  API_EP_STATUS: () => '/status',
  API_SUBJECT_UPDATE_WATCHED: () => '/watched'
}))

import { sleep } from '@utils'
import fetch from '@utils/fetch'
import { fetchCollectionSingleV0, fetchCollectionV0, fetchUserProgressV0 } from '@utils/fetch.v0'
import Fetch from '../fetch'

const mockFetchCollectionV0 = fetchCollectionV0 as jest.Mock

/** 构造被测实例, localList 为本地已有缓存 */
function createContext(localList: any[] = []) {
  const $: any = new Fetch()
  $.myId = 'test'
  $.myUserId = 1
  $.accessToken = { access_token: 'test', user_id: 1 }
  $.init = jest.fn(async () => true)
  $.userProgress = jest.fn(() => ({}))
  $.error = jest.fn()
  $.collection = {
    list: localList,
    _loaded: 1700000000
  }
  $.setState = jest.fn()
  $.save = jest.fn()
  return $
}

const mockFetch = fetch as jest.Mock
const mockEpisodes = fetchUserProgressV0 as jest.Mock
const mockSingle = fetchCollectionSingleV0 as jest.Mock

beforeEach(() => {
  jest.resetAllMocks()
})

function row(subject_id: number, ...ids: number[]) {
  return { subject_id, eps: ids.map(id => ({ id, status: { cn_name: '看过' } })) }
}

describe('fetchUserProgress', () => {
  it('重试失败不保存空进度，重试只请求数据', async () => {
    const $ = createContext()
    mockFetch
      .mockImplementationOnce(({ retryCb }) => retryCb())
      .mockRejectedValueOnce(Error('timeout'))
    await expect($.fetchUserProgress(1)).resolves.toBeUndefined()
    expect(mockFetch).toHaveBeenCalledTimes(2)
    expect(mockFetch.mock.calls[1][0].retryCb).toBeUndefined()
    expect($.setState).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })

  it.each([undefined, '', {}, { error: 'invalid_token' }, row(2, 10), row(1, 0), row(1, 1, 1)])(
    '拒绝无效、错条目或重复响应 %p',
    async data => {
      const $ = createContext()
      mockFetch.mockResolvedValue(data)
      await expect($.fetchUserProgress(1)).resolves.toBeUndefined()
      expect($.setState).not.toHaveBeenCalled()
      expect($.save).not.toHaveBeenCalled()
    }
  )

  it('空响应清除已有进度前必须确认完整的章节状态', async () => {
    const $ = createContext()
    $.userProgress.mockReturnValue({ 11: '看过' })
    mockFetch.mockResolvedValue(null)
    mockEpisodes
      .mockResolvedValueOnce({ total: 3, data: [] })
      .mockResolvedValueOnce({ total: 1, data: [{ episode: { id: 11 }, type: 2 }] })
      .mockResolvedValueOnce({ total: 1, data: [{ episode: { id: 11 }, type: 0 }] })
    await $.fetchUserProgress(1)
    await $.fetchUserProgress(1)
    expect($.save).not.toHaveBeenCalled()
    await expect($.fetchUserProgress(1)).resolves.toEqual(row(1))
    expect($.setState).toHaveBeenCalledWith({ userProgress: { 1: { _loaded: 1700000000 } } })
    expect($.save).toHaveBeenCalledTimes(1)
  })

  it('全量响应缺少部分章节时保留已确认的标记', async () => {
    const $ = createContext()
    $.userProgress.mockReturnValue({ 11: '抛弃' })
    mockFetch.mockResolvedValue([row(1, 10)])
    await $.fetchUserProgress()
    expect($.setState.mock.calls[0][0].userProgress[1]).toMatchObject({ 10: '看过', 11: '抛弃' })
  })

  it('冷启动时必须等进度缓存读完再写入', async () => {
    const $ = createContext()
    let finish: () => void
    $.init.mockReturnValueOnce(
      new Promise<void>(resolve => {
        finish = resolve
      })
    )
    mockFetch.mockResolvedValue(row(1, 10))
    const task = $.fetchUserProgress(1)
    await Promise.resolve()
    expect($.init).toHaveBeenCalledWith('userProgress')
    expect($.save).not.toHaveBeenCalled()
    finish!()
    await task
    expect($.save).toHaveBeenCalledTimes(1)
  })

  it('单条请求完成后清理顺序记录，旧全量未结束前保留保护', async () => {
    const $ = createContext()
    let resolveFull: (value: unknown) => void
    mockFetch
      .mockReturnValueOnce(
        new Promise(r => {
          resolveFull = r
        })
      )
      .mockResolvedValueOnce(row(1, 10))
    const full = $.fetchUserProgress()
    await $.fetchUserProgress(1)
    expect($.progressRequests.size).toBe(1)
    resolveFull!([row(1, 10)])
    await full
    expect($.progressRequests.size).toBe(0)

    await $.fetchUserProgress(2)
    expect($.progressRequests.size).toBe(0)
  })

  it('旧全量响应只写入未被新单条请求接管的条目', async () => {
    const $ = createContext()
    let resolve: (value: unknown) => void
    mockFetch
      .mockReturnValueOnce(
        new Promise(r => {
          resolve = r
        })
      )
      .mockResolvedValueOnce(row(1, 10, 11))
    const full = $.fetchUserProgress()
    await $.fetchUserProgress(1)
    resolve!([row(1, 10), row(2, 21)])
    await full
    expect($.setState.mock.calls[0][0].userProgress[1][11]).toBe('看过')
    expect($.setState.mock.calls[1][0].userProgress).toEqual({
      2: { 21: '看过', _loaded: 1700000000 }
    })
  })

  it('切换令牌时丢弃旧进度与收藏', async () => {
    const $ = createContext()
    mockFetch.mockResolvedValue(row(1, 10))
    mockFetchCollectionV0.mockResolvedValue({ list: [], _ok: true })
    const tasks = [$.fetchUserProgress(1), $.fetchCollection()]
    $.accessToken.access_token = 'next'
    await Promise.all(tasks)
    expect($.save).not.toHaveBeenCalled()
  })

  it('收藏移除后未完成的添加不能复活条目', async () => {
    const $ = createContext()
    mockSingle.mockResolvedValue({ subject_id: 1, type: 3 })
    const task = $.addCollection(1)
    $.removeCollection(1)
    await expect(task).resolves.toBe(false)
    expect($.save).not.toHaveBeenCalled()
  })

  it('单条回查不修改服务端返回的零进度', async () => {
    const $ = createContext([{ subject_id: 1, ep_status: 5 }])
    mockSingle.mockResolvedValue({ subject_id: 1, type: 3, ep_status: 0 })
    await $.fetchCollectionSingle(1)
    expect($.setState.mock.calls[0][0].collection.list[0].ep_status).toBe(0)
  })

  it('提交错误或无效目标不算成功', async () => {
    const $ = createContext()
    mockFetch
      .mockResolvedValueOnce({ code: 404, error: 'failed' })
      .mockResolvedValueOnce({ code: 200 })
    await expect($.doUpdateEpStatus({ status: 'watched' })).resolves.toBe(false)
    await expect($.doUpdateSubjectWatched({ subjectId: 1, sort: 0 })).resolves.toBe(false)
    await expect($.doUpdateEpStatus({ id: 1, status: 'watched' })).resolves.toBe(false)
    await expect($.doUpdateSubjectWatched({ subjectId: 1, sort: 2 })).resolves.toBe(true)
    expect(mockFetch).toHaveBeenCalledTimes(2)
  })
})

describe('addCollection', () => {
  const item = { subject_id: 1, type: 3, ep_status: 0 }

  function setup() {
    const $ = createContext([{ subject_id: 2 }])
    $.setState.mockImplementation(patch => Object.assign($, patch))
    return $
  }

  it('新增写入列表头部，保留全量刷新时间且不重复插入', async () => {
    const $ = setup()
    $.collection._loaded = 0
    mockSingle.mockResolvedValue(item)
    await expect($.addCollection('1')).resolves.toBe(true)
    expect($.collection).toEqual({ list: [item, { subject_id: 2 }], _loaded: 0 })
    expect(sleep).not.toHaveBeenCalled()
    await $.addCollection(1)
    expect($.collection.list).toHaveLength(2)
    expect($.save).toHaveBeenCalledTimes(1)
    expect(mockFetchCollectionV0).not.toHaveBeenCalled()
  })

  it.each([null, { subject_id: 1, type: 1 }])('首次回查为 %p 时延迟重试一次', async first => {
    const $ = setup()
    mockSingle.mockResolvedValueOnce(first).mockResolvedValueOnce(item)
    await expect($.addCollection(1)).resolves.toBe(true)
    expect(sleep).toHaveBeenCalledWith(600)
    expect(mockSingle).toHaveBeenCalledTimes(2)
    expect($.collection.list[0]).toEqual(item)
  })

  it('两次回查均未确认在看时保留原列表并记录失败', async () => {
    const $ = setup()
    mockSingle.mockResolvedValue({ subject_id: 1, type: 2 })
    await expect($.addCollection(1)).resolves.toBe(false)
    expect(mockSingle).toHaveBeenCalledTimes(2)
    expect($.save).not.toHaveBeenCalled()
    expect($.error).toHaveBeenCalledTimes(1)
  })

  it.each(['取消收藏', '切换账号'])('重试等待期间%s时停止回查', async action => {
    const $ = setup()
    mockSingle.mockResolvedValueOnce(null).mockResolvedValueOnce(item)
    ;(sleep as jest.Mock).mockImplementationOnce(() => {
      if (action === '取消收藏') $.removeCollection(1)
      else $.myUserId = 2
    })
    await expect($.addCollection(1)).resolves.toBe(false)
    expect(mockSingle).toHaveBeenCalledTimes(1)
    expect($.save).not.toHaveBeenCalled()
  })

  it('后发全量先返回时，新增合入最新列表', async () => {
    const $ = setup()
    let finish: (value: unknown) => void
    mockSingle.mockReturnValueOnce(new Promise(resolve => (finish = resolve)))
    const add = $.addCollection(1)
    mockFetchCollectionV0.mockResolvedValue({ list: [{ subject_id: 3 }], _ok: true, _loaded: 42 })
    await $.fetchCollection()
    finish(item)
    await expect(add).resolves.toBe(true)
    expect($.collection.list).toEqual([item, { subject_id: 3 }])
    expect($.collection._loaded).toBe(42)
  })

  it.each([true, false])('全量晚于新增返回时不能覆盖新增，先发全量：%s', async fullFirst => {
    const $ = setup()
    let finish: (value: unknown) => void
    mockFetchCollectionV0.mockReturnValueOnce(new Promise(resolve => (finish = resolve)))
    mockSingle.mockResolvedValue(item)
    const first = fullFirst ? $.fetchCollection() : $.addCollection(1)
    const second = fullFirst ? $.addCollection(1) : $.fetchCollection()
    await (fullFirst ? second : first)
    finish({ list: [], _ok: true })
    await (fullFirst ? first : second)
    expect($.collection.list).toEqual([item, { subject_id: 2 }])
  })

  it('同条目的普通回查不抢占新增，也不自行插入', async () => {
    const $ = setup()
    let finish: (value: unknown) => void
    mockSingle
      .mockReturnValueOnce(new Promise(resolve => (finish = resolve)))
      .mockResolvedValue(item)
    const add = $.addCollection(1)
    await expect($.fetchCollectionSingle(1)).resolves.toBe(false)
    finish(item)
    await expect(add).resolves.toBe(true)
    expect($.collection.list[0]).toEqual(item)
  })
})

describe('fetchCollection', () => {
  it.each([401, 429, 503])('仅明确 401 标记当前授权失效：%i', async status => {
    const $ = createContext()
    mockFetchCollectionV0.mockImplementationOnce(async (_id, _types, _type, config) => {
      expect(config).toMatchObject({ auth: true, timeout: 8000 })
      config.onError({ response: { status } })
      return { list: [], _ok: false }
    })
    await $.fetchCollection()
    expect($.tokenExpired).toBe(status === 401)
    expect($.save).not.toHaveBeenCalled()
  })

  it('新列表为空且本地已有 >= 2 条: 返回 null 且不覆盖本地缓存', async () => {
    const $ = createContext([{ subject_id: 1 }, { subject_id: 2 }])
    mockFetchCollectionV0.mockResolvedValue({
      list: [],
      _ok: false,
      _loaded: 1700000000
    })

    await expect($.fetchCollection()).resolves.toBeNull()
    expect($.setState).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })

  it('请求失败且本地不足 2 条: 同样不覆盖本地缓存', async () => {
    const $ = createContext([{ subject_id: 1 }])
    mockFetchCollectionV0.mockResolvedValue({
      list: [],
      _ok: false,
      _loaded: 1700000000
    })

    await expect($.fetchCollection()).resolves.toBeNull()
    expect($.setState).not.toHaveBeenCalled()
  })

  it('部分类型失败: 补齐本地同类型旧条目', async () => {
    const $ = createContext([
      { subject_id: 1, subject: { type: 2 } },
      { subject_id: 2, subject: { type: 1 } }
    ])
    const collection = {
      list: [{ subject_id: 3, subject: { type: 1 } }],
      _ok: true,
      _failedTypes: ['2'],
      _loaded: 1700000000
    }
    mockFetchCollectionV0.mockResolvedValue(collection)

    await expect($.fetchCollection()).resolves.toBe(collection)
    expect(collection.list.map(item => item.subject_id)).toEqual([3, 1])
  })

  it('成功但确实没有在看收藏: 返回空集合 (带 _ok) 并落库', async () => {
    const $ = createContext()
    const collection = {
      list: [],
      _ok: true,
      _loaded: 1700000000
    }
    mockFetchCollectionV0.mockResolvedValue(collection)

    await expect($.fetchCollection()).resolves.toBe(collection)
    expect($.setState).toHaveBeenCalledWith({ collection })
  })

  it('有在看收藏: 返回集合并落库', async () => {
    const $ = createContext()
    const collection = {
      list: [{ subject_id: 1 }],
      _ok: true,
      _loaded: 1700000000
    }
    mockFetchCollectionV0.mockResolvedValue(collection)

    await expect($.fetchCollection()).resolves.toBe(collection)
    expect($.setState).toHaveBeenCalledTimes(1)
  })
})
