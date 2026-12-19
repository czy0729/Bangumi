/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:24:03
 *
 * 在线人数历史刷新时同步当前 online 人数
 */
const mockAxios = jest.fn()

jest.mock('../computed', () => ({ __esModule: true, default: class {} }))

jest.mock('@utils', () => ({
  cheerio: jest.fn(),
  feedback: jest.fn(),
  getTimestamp: () => 1000
}))

jest.mock('@utils/bucket', () => ({ getBucketId: () => 0 }))

jest.mock('@utils/fetch', () => ({ fetchHTML: jest.fn(), xhrCustom: jest.fn() }))

jest.mock('@utils/kv', () => ({ get: jest.fn(), gets: jest.fn() }))

jest.mock('@utils/thirdParty', () => ({
  axios: (...args: unknown[]) => mockAxios(...args)
}))

jest.mock('@constants', () => new Proxy({}, { get: () => 'https://api.example.test/status' }))

jest.mock('../common', () => ({}))

import Fetch from '../fetch'

/** 构造被测实例: 真实 Fetch + 桩掉外部依赖 */
function createStore() {
  const $: Record<string, any> = new Fetch()
  $.state = { online: 0, onlineHistory: [] }
  $.setState = jest.fn((partial: Record<string, unknown>) => {
    Object.assign($.state, partial)
    return true
  })
  $.save = jest.fn()
  $.error = jest.fn()

  return $
}

beforeEach(() => {
  mockAxios.mockReset()
})

describe('fetchOnlineHistory', () => {
  it('刷新历史成功时以最新点同步 online 并持久化', async () => {
    mockAxios.mockResolvedValue({
      data: [
        { ts: 200, count: 9 },
        { ts: 100, count: 5 }
      ]
    })
    const $ = createStore()

    const list = await $.fetchOnlineHistory()

    expect(list).toEqual([
      { ts: 100, count: 5 },
      { ts: 200, count: 9 }
    ])
    expect($.state.onlineHistory).toEqual(list)
    expect($.state.online).toBe(9)
    expect($.save).toHaveBeenCalledWith('online')
  })

  it('请求失败时保留原有 online', async () => {
    mockAxios.mockRejectedValue(new Error('network'))
    const $ = createStore()
    $.state.online = 7

    expect(await $.fetchOnlineHistory()).toEqual([])
    expect($.state.online).toBe(7)
    expect($.save).not.toHaveBeenCalled()
  })

  it('数据为空时不做覆盖', async () => {
    mockAxios.mockResolvedValue({ data: [] })
    const $ = createStore()
    $.state.online = 7

    expect(await $.fetchOnlineHistory()).toEqual([])
    expect($.state.online).toBe(7)
    expect($.save).not.toHaveBeenCalled()
  })
})
