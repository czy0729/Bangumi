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

import { FETCH_TIMEOUT } from '../ds'
import { xhrCustom } from '../xhr'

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
  onerror: (() => void) | null = null
  ontimeout: (() => void) | null = null
  onabort: (() => void) | null = null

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

  /** 模拟响应到达 */
  respond(status: number, responseText: string = '') {
    this.status = status
    this.responseText = responseText
    this.readyState = 4
    this.onreadystatechange?.()
  }
}

describe('xhrCustom', () => {
  beforeAll(() => {
    ;(globalThis as any).XMLHttpRequest = FakeXMLHttpRequest
  })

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
