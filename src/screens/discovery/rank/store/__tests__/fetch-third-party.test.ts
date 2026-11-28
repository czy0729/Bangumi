/*
 * @Author: czy0729
 * @Date: 2026-11-28 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-28 21:00:00
 *
 * 验证排行榜云快照的慢加载兜底:
 * 快照必须等真实数据超过兜底时长仍未返回才写入, 避免数据到齐后列表二次跳变;
 * 读写全程使用入口时的 key (等待期间切换筛选不能写错 key);
 * 数据未加载或为空时不上传, 防止空列表覆盖云端已有快照;
 * 上传源是未过滤的原始数据 (受限用户的过滤结果不能残缺云端快照)
 *
 * 父类链 (Computed/State) 与测试无关且含装饰器, 直接替换为空类
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))

const mockSleepResolvers: (() => void)[] = []
let mockTs = 1000000

jest.mock('@stores', () => ({
  _: { window: { height: 667 } },
  collectionStore: {},
  tagStore: { init: jest.fn(async () => true) }
}))

jest.mock('@utils', () => ({
  ensureArrayLimit: jest.fn(),
  getTimestamp: () => mockTs,
  sleep: jest.fn(
    () =>
      new Promise<void>(resolve => {
        mockSleepResolvers.push(resolve)
      })
  )
}))

jest.mock('@utils/kv', () => ({
  get: jest.fn(),
  update: jest.fn()
}))

// @constants barrel 存在循环依赖 (constants → html → @utils → @constants),
// jest 下 export-star 会丢成员, 这里只提供被测链路需要的常量
jest.mock('@constants', () => ({
  D7: 604800,
  SNAPSHOT_FALLBACK_DELAY: 1600,
  DATA_AIRTIME: ['全部'],
  DATA_ANIME_AREA: ['全部'],
  DATA_ANIME_TAG: ['全部'],
  DATA_ANIME_TARGET: ['全部'],
  DATA_CLASSIFICATION: ['全部'],
  DATA_MONTH: ['全部'],
  DATA_SOURCE: ['全部'],
  DATA_THEME: ['全部'],
  MODEL_SUBJECT_TYPE: { getLabel: (value: any) => (value === '动画' ? 'anime' : value) },
  MODEL_TAG_ORDERBY: { getValue: (value: any) => value }
}))

import { tagStore } from '@stores'
import { sleep } from '@utils'
import { get, update } from '@utils/kv'
import { SNAPSHOT_FALLBACK_DELAY } from '@constants'
import { THIRD_PARTY_DELAY } from '../ds'
import Fetch, { THIRD_PARTY_UPDATED } from '../fetch'

import type { Rank } from '@stores/tag/types'

const KEY = 'rank_v2_test'

/** 触发延迟任务并走完 KV 异步链, 停在兜底等待挂起点 */
async function startFetch($: any) {
  $.fetchThirdParty()
  await jest.advanceTimersByTimeAsync(THIRD_PARTY_DELAY)
}

/** 兜底等待结束后走完写入与补丁更新的异步链 */
async function releaseFallback() {
  mockSleepResolvers.shift()!()
  await jest.advanceTimersByTimeAsync(0)
}

/** 构造被测实例: 真实 Fetch + 桩掉父类成员 */
function createContext({
  rankLoaded = false,
  rankList = [{ id: 1 }] as any[],
  rankRawLoaded,
  rankRawList,
  stubUpdate = true
}: {
  rankLoaded?: boolean
  rankList?: any[]
  rankRawLoaded?: boolean
  rankRawList?: any[]
  stubUpdate?: boolean
} = {}) {
  const $: any = new Fetch()

  $.state = { ota: {} }
  $.setState = jest.fn((partial: Record<string, any>) => {
    Object.assign($.state, partial)
    return true
  })

  // ota 派生与真实实现一致 (从 state 读取)
  Object.defineProperty($, 'ota', {
    get() {
      return $.state.ota[$.thirdPartyKey]
    }
  })

  // rank 为过滤后的展示数据, rankRaw 为原始数据 (云快照上传源)
  $._rankLoaded = rankLoaded
  $._rankList = rankList
  Object.defineProperty($, 'rank', {
    get() {
      return { _loaded: $._rankLoaded, list: $._rankList }
    }
  })

  $._rankRawLoaded = rankRawLoaded ?? rankLoaded
  $._rankRawList = rankRawList ?? rankList
  Object.defineProperty($, 'rankRaw', {
    get() {
      return { _loaded: $._rankRawLoaded, list: $._rankRawList }
    }
  })

  $.thirdPartyKey = KEY
  if (stubUpdate) {
    $.updateThirdParty = jest.fn()
  }

  return $
}

/** 构造云端快照数据 */
function makeSnapshot(stale: boolean) {
  return {
    list: [{ id: 1, cover: '', name: 'x' }],
    ts: stale ? mockTs - 604800 - 1 : mockTs
  } as unknown as Rank
}

beforeEach(() => {
  jest.useFakeTimers()
  mockTs = 1000000
  mockSleepResolvers.length = 0
  THIRD_PARTY_UPDATED.length = 0
  ;(tagStore.init as jest.Mock).mockClear()
  ;(sleep as jest.Mock).mockClear()
  ;(get as jest.Mock).mockReset()
  ;(update as jest.Mock).mockReset()
})

afterEach(() => {
  jest.useRealTimers()
})

describe('fetchThirdParty', () => {
  it('真实数据已加载时不再请求快照', async () => {
    const $ = createContext({ rankLoaded: true })

    await startFetch($)

    expect(get).not.toHaveBeenCalled()
    expect($.state.ota[KEY]).toBeUndefined()
  })

  it('云端无数据时立即写入空标记 (用于判断是否需要更新云数据)', async () => {
    const $ = createContext()
    ;(get as jest.Mock).mockResolvedValueOnce(null)

    await startFetch($)

    expect($.state.ota[KEY]).toEqual({ list: [], _loaded: 0 })
    expect(sleep).not.toHaveBeenCalled()
  })

  it('真实数据未返回时, 快照等到兜底时间点才写入', async () => {
    const $ = createContext()
    const data = makeSnapshot(false)
    ;(get as jest.Mock).mockResolvedValueOnce(data)

    await startFetch($)

    // 兜底等待期间不上屏
    expect(sleep).toHaveBeenCalledWith(SNAPSHOT_FALLBACK_DELAY)
    expect($.state.ota[KEY]).toBeUndefined()

    await releaseFallback()

    expect($.state.ota[KEY]).toEqual({ ...data, _loaded: mockTs })
    // 真实数据未到, 更新判断交给 fetchRank
    expect($.updateThirdParty).not.toHaveBeenCalled()
  })

  it('等待期间真实数据先到, 云快照过期时补一次更新', async () => {
    const $ = createContext()
    ;(get as jest.Mock).mockResolvedValueOnce(makeSnapshot(true))

    await startFetch($)

    // 真实数据先到
    $._rankLoaded = true
    $._rankRawLoaded = true

    await releaseFallback()

    expect($.state.ota[KEY]).toEqual(expect.objectContaining({ list: expect.any(Array) }))
    expect($.updateThirdParty).toHaveBeenCalledTimes(1)
  })

  it('等待期间真实数据先到且云快照未过期, 不重复更新', async () => {
    const $ = createContext()
    ;(get as jest.Mock).mockResolvedValueOnce(makeSnapshot(false))

    await startFetch($)

    $._rankLoaded = true
    $._rankRawLoaded = true
    await releaseFallback()

    expect($.updateThirdParty).not.toHaveBeenCalled()
  })

  it('等待期间切换筛选, 快照仍写入切换前的 key', async () => {
    const $ = createContext()
    const data = makeSnapshot(true)
    ;(get as jest.Mock).mockResolvedValueOnce(data)

    await startFetch($)
    expect(get).toHaveBeenCalledWith(KEY)

    // 用户切换筛选 → 当前 key 变化, 真实数据也先到
    $.thirdPartyKey = 'rank_v2_other'
    $._rankLoaded = true
    $._rankRawLoaded = true

    await releaseFallback()

    // 旧快照写回旧 key, 不污染新 key
    expect($.state.ota[KEY]).toEqual({ ...data, _loaded: mockTs })
    expect($.state.ota['rank_v2_other']).toBeUndefined()
    // key 已变化, 旧 key 的补丁更新交给下次访问
    expect($.updateThirdParty).not.toHaveBeenCalled()
  })

  it('等待期间真实数据返回空列表, 不上传覆盖云端快照', async () => {
    const $ = createContext({ stubUpdate: false })
    ;(get as jest.Mock).mockResolvedValueOnce(makeSnapshot(true))

    await startFetch($)

    // 真实数据先到但为空 (筛选无结果或请求失败)
    $._rankLoaded = true
    $._rankList = []
    $._rankRawLoaded = true
    $._rankRawList = []

    await releaseFallback()

    expect(update).not.toHaveBeenCalled()
  })
})

describe('updateThirdParty', () => {
  it('数据未加载时不上传', async () => {
    const $ = createContext({ rankLoaded: false, stubUpdate: false })
    $.thirdPartyKey = 'rank_v2_update_not_loaded'

    await $.updateThirdParty()
    await jest.advanceTimersByTimeAsync(0)

    expect(update).not.toHaveBeenCalled()
  })

  it('原始列表为空时不上传 (防止空列表覆盖云端快照)', async () => {
    const $ = createContext({
      rankLoaded: true,
      rankRawLoaded: true,
      rankRawList: [],
      stubUpdate: false
    })
    $.thirdPartyKey = 'rank_v2_update_empty'

    await $.updateThirdParty()
    await jest.advanceTimersByTimeAsync(0)

    expect(update).not.toHaveBeenCalled()
  })

  it('上传原始数据而非过滤后的列表 (受限用户的过滤结果不残缺云端快照)', async () => {
    const $ = createContext({
      rankLoaded: true,
      rankList: [{ id: 2 }],
      rankRawLoaded: true,
      rankRawList: [{ id: 1, collected: true }, { id: 2 }],
      stubUpdate: false
    })
    $.thirdPartyKey = 'rank_v2_update_raw'

    await $.updateThirdParty()
    await jest.advanceTimersByTimeAsync(0)

    expect(update).toHaveBeenCalledWith('rank_v2_update_raw', {
      list: [{ id: 1 }, { id: 2 }]
    })
  })

  it('同一 key 只上传一次', async () => {
    const $ = createContext({ rankLoaded: true, stubUpdate: false })
    $.thirdPartyKey = 'rank_v2_update_dedupe'

    await $.updateThirdParty()
    await $.updateThirdParty()
    await jest.advanceTimersByTimeAsync(0)

    expect(update).toHaveBeenCalledTimes(1)
  })
})
