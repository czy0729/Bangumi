/*
 * @Author: czy0729
 * @Date: 2026-12-06 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 12:00:00
 *
 * xhrCustom 的失败路径: 非 2xx 状态码一律 reject 并带请求超时
 */
jest.mock('@utils/proxy', () => ({
  applyProxy: (url: string, headers: Record<string, string> = {}) => ({
    url,
    headers: { ...headers },
    proxyType: ''
  }),
  logProxy: jest.fn()
}))

jest.mock('../utils', () => ({
  checkDenied: jest.fn(),
  err: jest.fn(),
  log: jest.fn()
}))

jest.mock('../../async', () => ({ syncUserStore: () => ({ userCookie: {} }) }))
jest.mock('../../ui', () => ({ loading: jest.fn() }))

import { loading } from '../../ui'
import { FETCH_TIMEOUT, SubmitInterruptedError } from '../ds'
import { checkDenied } from '../utils'
import { ping, xhrCustom, xhrSubmit } from '../xhr'

class FakeXMLHttpRequest {
  static last: FakeXMLHttpRequest

  method = ''
  url = ''
  status = 0
  readyState = 0
  responseText = ''
  timeout = 0
  withCredentials = false
  headers: Record<string, string> = {}
  onreadystatechange: (() => void) | null = null
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  ontimeout: (() => void) | null = null
  onabort: (() => void) | null = null
  abort = jest.fn()

  constructor() {
    FakeXMLHttpRequest.last = this
  }

  open(method: string, url: string) {
    this.method = method
    this.url = url
    this.readyState = 1
  }

  setRequestHeader(key: string, value: string) {
    this.headers[key] = value
  }

  send() {}

  /** 模拟响应到达 (默认 DONE, 可传 HEADERS_RECEIVED 验证 headers 模式) */
  respond(status: number, responseText: string = '', readyState: number = 4) {
    this.status = status
    this.responseText = responseText
    this.readyState = readyState
    this.onreadystatechange?.()
    if (readyState === 4) this.onload?.()
  }
}

beforeAll(() => {
  ;(globalThis as any).XMLHttpRequest = FakeXMLHttpRequest
})

describe('xhrSubmit', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('HTTP 非 200 返回 null，未收到响应头就超时则结果未知', async () => {
    const result = xhrSubmit({ url: 'https://bgm.tv/submit' })
    expect(FakeXMLHttpRequest.last.timeout).toBe(FETCH_TIMEOUT)
    FakeXMLHttpRequest.last.ontimeout?.()
    await expect(result).rejects.toBeInstanceOf(SubmitInterruptedError)
    const failed = xhrSubmit({ url: 'https://bgm.tv/submit' })
    FakeXMLHttpRequest.last.respond(403)
    await expect(failed).resolves.toBeNull()
  })

  it.each(['ontimeout', 'onerror', 'onabort'] as const)(
    '收到 200 响应头后先触发 DONE 再触发 %s 则结果未知',
    async event => {
      const hide = jest.fn()
      jest.mocked(loading).mockReturnValueOnce(hide)
      const result = xhrSubmit({ url: 'https://bgm.tv/submit' })
      const request = FakeXMLHttpRequest.last
      request.respond(200, '', 2)
      request.readyState = 4
      request.onreadystatechange?.()
      request[event]?.()
      request.onload?.()
      await expect(result).rejects.toBeInstanceOf(SubmitInterruptedError)
      expect(hide).toHaveBeenCalledTimes(1)
    }
  )

  it('初始化同步异常返回 null', async () => {
    jest.mocked(checkDenied).mockImplementationOnce(() => {
      throw new Error('denied')
    })
    await expect(xhrSubmit({ url: 'https://bgm.tv/submit' })).resolves.toBeNull()
  })

  it('send 同步异常返回 null 且只关闭一次加载提示', async () => {
    const hide = jest.fn()
    jest.mocked(loading).mockReturnValueOnce(hide)
    jest.spyOn(FakeXMLHttpRequest.prototype, 'send').mockImplementationOnce(() => {
      throw new Error('send')
    })
    await expect(xhrSubmit({ url: 'https://bgm.tv/submit' })).resolves.toBeNull()
    FakeXMLHttpRequest.last.onerror?.()
    expect(hide).toHaveBeenCalledTimes(1)
  })

  it.each(['', '{}', '{"status":"error"}', '{"status":"ok"}', '<html>', '{'])(
    'HTTP 200 原样返回响应文本 %j',
    async body => {
      const result = xhrSubmit({ url: 'https://bgm.tv/submit' })
      FakeXMLHttpRequest.last.respond(200, body)
      await expect(result).resolves.toBe(body)
    }
  )
})

describe('xhrCustom', () => {
  it('2xx resolve, 且设置了请求超时', async () => {
    const promise = xhrCustom({ url: 'https://bgm.tv/a' })
    const request = FakeXMLHttpRequest.last
    expect(request.timeout).toBe(FETCH_TIMEOUT)

    request.respond(200, 'ok')
    await expect(promise).resolves.toBeDefined()
  })

  it('403 会 reject 而不是挂起', async () => {
    const promise = xhrCustom({ url: 'https://bgm.tv/403' })
    FakeXMLHttpRequest.last.respond(403, 'forbidden')

    await expect(promise).rejects.toThrow('403')
  })

  it('429 与 5xx 同样 reject', async () => {
    const tooMany = xhrCustom({ url: 'https://bgm.tv/429' })
    FakeXMLHttpRequest.last.respond(429)
    await expect(tooMany).rejects.toThrow('429')

    const unavailable = xhrCustom({ url: 'https://bgm.tv/503' })
    FakeXMLHttpRequest.last.respond(503)
    await expect(unavailable).rejects.toThrow('503')
  })

  it('网络错误走 onerror reject', async () => {
    const promise = xhrCustom({ url: 'https://bgm.tv/lost' })
    FakeXMLHttpRequest.last.onerror?.()

    await expect(promise).rejects.toThrow('xhrCustom onError')
  })

  it('超时走 ontimeout reject', async () => {
    const promise = xhrCustom({ url: 'https://bgm.tv/slow' })
    FakeXMLHttpRequest.last.ontimeout?.()

    await expect(promise).rejects.toThrow('xhrCustom onTimeout')
  })
})

describe('ping', () => {
  it('complete 模式在 DONE 结算, 非 200 返回 0 并 abort', async () => {
    const promise = ping('https://bgm.tv/a')
    const request = FakeXMLHttpRequest.last
    expect(request.timeout).toBe(3000)

    request.respond(404)
    await expect(promise).resolves.toBe(0)
    expect(request.abort).toHaveBeenCalled()
  })

  it('headers 模式在 HEADERS_RECEIVED 结算', async () => {
    const promise = ping('https://bgm.tv/b', {}, 1000, 'headers')

    FakeXMLHttpRequest.last.respond(200, '', 2)
    await expect(promise).resolves.toBeGreaterThanOrEqual(0)
  })

  it('网络错误与超时按 0 处理', async () => {
    const onError = ping('https://bgm.tv/c')
    FakeXMLHttpRequest.last.onerror?.()
    await expect(onError).resolves.toBe(0)

    const onTimeout = ping('https://bgm.tv/d')
    FakeXMLHttpRequest.last.ontimeout?.()
    await expect(onTimeout).resolves.toBe(0)
  })
})
