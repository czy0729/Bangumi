/*
 * @Author: czy0729
 * @Date: 2026-12-08 18:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 21:00:00
 *
 * fetchAPI: 参数拼装 / 授权头 / 错误返回 / 失败重试
 */
jest.mock('@constants/device', () => ({ WEB: false }))

jest.mock('@constants/env', () => ({ UA: 'jest-ua' }))

jest.mock('../../proxy', () => ({
  applyProxy: (url: string, headers: Record<string, string>) => ({
    url,
    headers,
    proxyType: 'direct'
  }),
  logProxy: jest.fn()
}))

jest.mock('../../async', () => ({
  syncUserStore: jest.fn(),
  syncSystemStore: jest.fn(() => ({ setting: { workerProxy: '' } }))
}))

jest.mock('../../ui', () => ({
  loading: jest.fn(() => jest.fn())
}))

jest.mock('../../dom', () => ({
  isDevtoolsOpen: () => false
}))

jest.mock('../../thirdParty/fetch-polyfill', () => ({
  __esModule: true,
  default: jest.fn()
}))

// fetch.ts 的 sleep / urlStringify 来自 @utils barrel, 只替身这几个纯函数
jest.mock('../../utils', () => ({
  getTimestamp: () => 1700000000,
  sleep: () => Promise.resolve(),
  urlStringify: (data: Record<string, unknown>) =>
    Object.keys(data)
      .map(key => `${key}=${data[key]}`)
      .join('&')
}))

import { syncUserStore } from '../../async'
import fetch from '../../thirdParty/fetch-polyfill'
import { loading } from '../../ui'
import { fetchAPI } from '../fetch'

const fetchMock = fetch as unknown as jest.Mock
const syncUserStoreMock = syncUserStore as jest.Mock

/** 构造 polyfill 的响应对象 */
function response(json: unknown) {
  return { json: () => Promise.resolve(json) }
}

describe('fetchAPI', () => {
  const setOutdate = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    syncUserStoreMock.mockReturnValue({ accessToken: {}, setOutdate })
  })

  it('GET 拼接 app_id / state 与查询参数', async () => {
    fetchMock.mockResolvedValueOnce(response({ code: 200 }))

    const result = await fetchAPI({ url: 'https://api.bgm.tv/v0/x', data: { k: 'v' } })

    expect(result).toEqual({ code: 200 })
    const [url, config] = fetchMock.mock.calls[0]
    expect(url).toContain('https://api.bgm.tv/v0/x?')
    expect(url).toContain('app_id=')
    expect(url).toContain('k=v')
    expect(url).toMatch(/state=\d+/)
    expect(config.method).toBe('GET')
    expect(config.body).toBeUndefined()
  })

  it('POST 使用 urlencoded 请求体并显示 loading', async () => {
    const hide = jest.fn()
    ;(loading as jest.Mock).mockReturnValueOnce(hide)
    fetchMock.mockResolvedValueOnce(response({ code: 200 }))

    await fetchAPI({ method: 'POST', url: 'https://api.bgm.tv/x', data: { k: 'v' } })

    const [, config] = fetchMock.mock.calls[0]
    expect(config.method).toBe('POST')
    expect(config.headers['Content-Type']).toBe('application/x-www-form-urlencoded')
    expect(config.body).toContain('k=v')
    expect(loading).toHaveBeenCalledTimes(1)
    expect(hide).toHaveBeenCalledTimes(1)
  })

  it('有 token 时带 Authorization, 结果里的 null 归一为空串', async () => {
    syncUserStoreMock.mockReturnValue({
      accessToken: { access_token: 'abc', token_type: 'Bearer' },
      setOutdate
    })
    fetchMock.mockResolvedValueOnce(response({ a: null, b: { c: null } }))

    const result = await fetchAPI({ url: 'https://api.bgm.tv/x' })

    const [, config] = fetchMock.mock.calls[0]
    expect(config.headers.Authorization).toBe('Bearer abc')
    expect(result).toEqual({ a: '', b: { c: '' } })
  })

  it('仅在显式请求时区分 HTTP 200 的 null 与空字符串', async () => {
    for (const body of [null, '', null]) {
      fetchMock.mockResolvedValueOnce({ ...response(body), status: 200 })
    }
    const args = { url: '/progress', preserveNull: true }
    await expect(fetchAPI(args)).resolves.toBeNull()
    await expect(fetchAPI(args)).resolves.toBe('')
    await expect(fetchAPI({ url: '/progress' })).resolves.toBe('')
  })

  it('HTTP 错误没有 error 字段时仍返回失败', async () => {
    fetchMock.mockResolvedValueOnce({ ...response({ message: 'busy' }), status: 503 })
    await expect(fetchAPI({ url: '/collection' })).resolves.toMatchObject({
      code: 503,
      error: expect.any(String)
    })
  })

  it('旧令牌的迟到响应不标记新会话过期', async () => {
    const accessToken = { access_token: 'old', token_type: 'Bearer' }
    syncUserStoreMock.mockReturnValue({ accessToken, setOutdate })
    fetchMock.mockResolvedValueOnce(response({ code: 401, error: 'invalid_token' }))
    const task = fetchAPI({ url: '/progress' })
    accessToken.access_token = 'new'
    await task
    expect(setOutdate).not.toHaveBeenCalled()
  })

  it('invalid_token 时标记登录过期并返回错误体', async () => {
    syncUserStoreMock.mockReturnValue({
      accessToken: { access_token: 'abc', token_type: 'Bearer' },
      setOutdate
    })
    fetchMock.mockResolvedValueOnce(response({ code: 401, error: 'invalid_token', request: 'r' }))

    const result = await fetchAPI({ url: 'https://api.bgm.tv/x' })

    expect(setOutdate).toHaveBeenCalledTimes(1)
    expect(result).toEqual({ code: 401, error: 'invalid_token', request: 'r' })
  })

  it('GET 失败且没有 retryCb 时直接抛出', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network'))

    await expect(fetchAPI({ url: 'https://api.bgm.tv/x' })).rejects.toThrow('network')
  })

  it('GET 失败且有 retryCb 时交给重试回调', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network'))
    const retryCb = jest.fn(() => 'retried')

    const result = await fetchAPI({ url: 'https://api.bgm.tv/x', retryCb })

    expect(retryCb).toHaveBeenCalledTimes(1)
    expect(result).toBe('retried')
  })

  it('GET 重试达到上限后转为抛错', async () => {
    // retryCache 是模块级状态, 用独立 URL 避免影响其它用例
    const url = 'https://api.bgm.tv/retry-exhaust'
    const retryCb = jest.fn(() => 'retried')
    // 第一次失败走 retryCb, 第二次失败时计数达到 FETCH_RETRY 上限, 直接抛错
    fetchMock.mockRejectedValueOnce(new Error('network'))
    await expect(fetchAPI({ url, retryCb })).resolves.toBe('retried')
    expect(retryCb).toHaveBeenCalledTimes(1)

    fetchMock.mockRejectedValueOnce(new Error('network'))
    await expect(fetchAPI({ url, retryCb })).rejects.toThrow('network')
    expect(retryCb).toHaveBeenCalledTimes(1)
  })

  it('POST 失败不进重试, 直接抛出', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network'))
    const retryCb = jest.fn()

    await expect(
      fetchAPI({ method: 'POST', url: 'https://api.bgm.tv/x', retryCb })
    ).rejects.toThrow('network')
    expect(retryCb).not.toHaveBeenCalled()
  })
})
