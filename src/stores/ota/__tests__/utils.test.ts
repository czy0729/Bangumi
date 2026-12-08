/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:40:00
 *
 * 详情拉取: 成功入库 / 失败标记 / 缺封面重试 / 判重跳过
 */
jest.mock('@utils/fetch', () => ({
  queue: (tasks: (() => Promise<unknown>)[]) => Promise.all(tasks.map(task => task()))
}))

jest.mock('@utils/thirdParty/crypto', () => ({
  __esModule: true,
  default: { get: jest.fn() }
}))

import Crypto from '@utils/thirdParty/crypto'
import { fetchDetailPage, fetchDetails, isFailed } from '../utils'

import type { SubjectId } from '@types'

const mockCryptoGet = Crypto.get as jest.Mock
const fetchMock = jest.fn()

beforeEach(() => {
  jest.clearAllMocks()
  global.fetch = fetchMock as unknown as typeof fetch
})

/** 构造成功响应 */
function okResponse(text: string) {
  return { ok: true, status: 200, text: () => Promise.resolve(text) }
}

/** 构造失败响应 */
function ngResponse(status: number) {
  return { ok: false, status, text: () => Promise.resolve('') }
}

describe('fetchDetails', () => {
  it('成功条目按 key 前缀返回', async () => {
    fetchMock.mockResolvedValue(okResponse('data'))
    mockCryptoGet.mockReturnValue({ id: 1, _loaded: true })

    const result = await fetchDetails([1], 'anime', id => `https://cdn.test/${id}`, () => true)

    expect(result).toEqual({ anime_1: { id: 1, _loaded: true } })
    expect(mockCryptoGet).toHaveBeenCalledWith('data')
  })

  it('请求非 2xx 时记失败且不返回数据', async () => {
    fetchMock.mockResolvedValue(ngResponse(404))

    const result = await fetchDetails(
      [1002],
      'anime',
      id => `https://cdn.test/${id}`,
      () => true
    )

    expect(result).toEqual({})
    expect(isFailed('anime_1002')).toBe(true)
  })

  it('解密为空或校验不通过时记失败', async () => {
    fetchMock.mockResolvedValue(okResponse('x'))
    mockCryptoGet.mockReturnValue(null)

    expect(
      await fetchDetails([1003], 'anime', id => `https://cdn.test/${id}`, () => true)
    ).toEqual({})
    expect(isFailed('anime_1003')).toBe(true)

    mockCryptoGet.mockReturnValue({ id: 1004 })
    expect(
      await fetchDetails([1004], 'anime', id => `https://cdn.test/${id}`, () => false)
    ).toEqual({})
    expect(isFailed('anime_1004')).toBe(true)
  })

  it('请求异常时记失败', async () => {
    fetchMock.mockRejectedValue(new Error('network'))

    expect(
      await fetchDetails([1005], 'anime', id => `https://cdn.test/${id}`, () => true)
    ).toEqual({})
    expect(isFailed('anime_1005')).toBe(true)
  })
})

type Item = Record<string, unknown>

type Options = {
  list?: number[]
  cache?: Record<string, Partial<Item> | undefined>
}

/** 构造 fetchDetailPage 入参 */
function makeOptions({ list = [], cache = {} }: Options = {}) {
  return {
    list,
    name: 'detail',
    label: 'test',
    cache,
    subjectId: (index: number) => index as SubjectId,
    getUrl: (id: SubjectId) => `https://cdn.test/${id}`,
    isLoaded: (item: Partial<Item>) => !!item._loaded,
    hasCover: (item: Item) => !!item.cover
  }
}

describe('fetchDetailPage', () => {
  it('已缓存且有封面时不请求', async () => {
    const result = await fetchDetailPage<Item>(
      makeOptions({
        list: [2001],
        cache: { detail_2001: { _loaded: true, cover: 'https://a.jpg' } }
      })
    )

    expect(result).toEqual({})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('已加载但缺封面的条目只重试一次', async () => {
    const options = makeOptions({
      list: [2002],
      cache: { detail_2002: { _loaded: true, cover: '' } }
    })
    fetchMock.mockResolvedValue(okResponse('x'))
    mockCryptoGet.mockReturnValue({ _loaded: true, cover: 'https://a.jpg' })

    expect(await fetchDetailPage<Item>(options)).toEqual({
      detail_2002: { _loaded: true, cover: 'https://a.jpg' }
    })

    fetchMock.mockClear()
    await fetchDetailPage<Item>(options)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('无缓存的条目发起请求', async () => {
    fetchMock.mockResolvedValue(okResponse('x'))
    mockCryptoGet.mockReturnValue({ _loaded: true })

    const result = await fetchDetailPage<Item>(makeOptions({ list: [2003] }))

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result).toEqual({ detail_2003: { _loaded: true } })
  })

  it('失败过的条目本轮不再请求', async () => {
    fetchMock.mockResolvedValue(ngResponse(500))

    await fetchDetailPage<Item>(makeOptions({ list: [2004] }))
    expect(fetchMock).toHaveBeenCalledTimes(1)

    fetchMock.mockClear()
    await fetchDetailPage<Item>(makeOptions({ list: [2004] }))
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
