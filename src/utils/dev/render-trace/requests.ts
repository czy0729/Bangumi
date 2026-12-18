/*
 * @Author: czy0729
 * @Date: 2026-12-10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 *
 * 开发环境请求捕获: 拦截 fetch / XMLHttpRequest, 汇总到调试面板
 */
import { DEV } from '@src/config'
import {
  DEBUG_HEADERS,
  getDeviceInfo,
  getRenderTraceEndpoint,
  getRenderTraceOrigin,
  getSession,
  withTimeout
} from './ds'

interface RequestRecord {
  time: number
  method: string
  url: string
  status: number
  duration: number
  type: string
  size: number
  decoded: number
  encoding?: string
  body?: string

  /** 完整文本, 只用于服务端计算压缩后体积, 不会存储 */
  payload?: string
  error?: string
}

/** 请求上报接口 */
const REQUEST_API = '/api/requests'

const FLUSH_INTERVAL = 600

/** 单次上报超时 */
const SEND_TIMEOUT = 5000
const MAX_BUFFER = 200
const MAX_BATCH = 50
const MAX_URL = 2000
const MAX_BODY = 4000
const MAX_BODY_BYTES = 2 * 1024 * 1024

/** 计算压缩体积的文本下限/上限 */
const MIN_PAYLOAD = 5 * 1024
const MAX_PAYLOAD = 512 * 1024

const holder = globalThis as {
  __RS_REQUEST_CAPTURE__?: boolean
  fetch: typeof fetch
}

const buffer: RequestRecord[] = []
let timer: ReturnType<typeof setTimeout> | null = null
let flushing = false

/** 开发面板自己的上报不计入请求列表 */
function shouldSkip(url: string): boolean {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return true

  if (url === getRenderTraceEndpoint()) return true

  if (url.split('?')[0].split('#')[0].endsWith('/logs')) return true

  // 只跳过调试服务自身 origin 的接口; 相对路径不靠 URL 猜测
  const origin = getRenderTraceOrigin()
  return !!origin && url.startsWith(`${origin}/api/`)
}

/** 调试服务自己的请求带标记头, 不依赖 URL 规则 */
function hasDebugHeader(input: RequestInfo | URL, init?: RequestInit): boolean {
  if (init?.headers && headerHasMarker(init.headers)) return true
  if (typeof input === 'object' && input && 'headers' in input) {
    return (input as Request).headers.get('x-debug-panel') === '1'
  }

  return false
}

function headerHasMarker(headers: RequestInit['headers']): boolean {
  if (!headers) return false
  if (typeof (headers as Headers).get === 'function') {
    return (headers as Headers).get('x-debug-panel') === '1'
  }

  const entries: [string, string][] = Array.isArray(headers)
    ? (headers as [string, string][])
    : Object.entries(headers as Record<string, string>)

  return entries.some(
    ([key, value]) => String(key).toLowerCase() === 'x-debug-panel' && String(value) === '1'
  )
}

function report(record: RequestRecord) {
  if (record.url.length > MAX_URL) record.url = record.url.slice(0, MAX_URL)

  // 带完整文本的记录单独发, 避免整批 JSON 超过服务端限制
  if (record.payload) {
    void sendBatch([record])
    return
  }

  buffer.push(record)
  if (buffer.length > MAX_BUFFER) buffer.splice(0, buffer.length - MAX_BUFFER)
  if (timer) return

  timer = setTimeout(() => {
    timer = null
    void flush()
  }, FLUSH_INTERVAL)
}

async function sendBatch(requests: RequestRecord[]) {
  try {
    await withTimeout(
      fetch(`${getRenderTraceOrigin()}${REQUEST_API}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...DEBUG_HEADERS },
        body: JSON.stringify({
          time: Date.now(),
          session: getSession(),
          device: getDeviceInfo(),
          requests
        })
      }),
      SEND_TIMEOUT
    )
  } catch {}
}

async function flush() {
  if (flushing || !buffer.length) return

  flushing = true
  const requests = buffer.splice(0, MAX_BATCH)
  await sendBatch(requests)

  flushing = false
  if (buffer.length && !timer) {
    timer = setTimeout(() => {
      timer = null
      void flush()
    }, FLUSH_INTERVAL)
  }
}

function toNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0
}

/** 上报外部来源 (如 WebView 注入脚本) 采集的请求记录 */
export function reportRequests(records: unknown) {
  if (!DEV || !Array.isArray(records)) return

  records.forEach(item => {
    if (!item || typeof item !== 'object') return

    const raw = item as Record<string, unknown>
    if (typeof raw.url !== 'string' || !raw.url) return

    const url = raw.url.slice(0, MAX_URL)
    if (shouldSkip(url)) return

    report({
      time: toNumber(raw.time) || Date.now(),
      method: typeof raw.method === 'string' ? raw.method.toUpperCase().slice(0, 10) : 'GET',
      url,
      status: toNumber(raw.status),
      duration: toNumber(raw.duration),
      type: typeof raw.type === 'string' ? raw.type.slice(0, 20) : 'other',
      size: toNumber(raw.size),
      decoded: toNumber(raw.decoded),
      encoding: typeof raw.encoding === 'string' ? raw.encoding.slice(0, 20) : undefined,
      body: typeof raw.body === 'string' ? raw.body.slice(0, MAX_BODY) : undefined,
      payload:
        typeof raw.payload === 'string' &&
        raw.payload.length >= MIN_PAYLOAD &&
        raw.payload.length <= MAX_PAYLOAD
          ? raw.payload
          : undefined,
      error: typeof raw.error === 'string' ? raw.error.slice(0, 500) : undefined
    })
  })
}

function extractUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input
  if (input instanceof URL) return input.href
  if (typeof input === 'object' && input && 'url' in input) return String(input.url)

  return String(input)
}

function extractMethod(input: RequestInfo | URL, init?: RequestInit): string {
  const method =
    init?.method || (typeof input === 'object' && 'method' in input ? input.method : '')

  return String(method || 'GET').toUpperCase()
}

/** 只读文本类响应, 避免把图片/二进制读进内存 */
function isTextType(contentType: string | null | undefined): boolean {
  if (!contentType) return false

  return /json|text|javascript|xml|x-www-form-urlencoded|graphql/i.test(contentType)
}

/** 截断展示用的响应体 */
function cutBody(text: string): string {
  return text.length > MAX_BODY ? `${text.slice(0, MAX_BODY)}\n...(truncated)` : text
}

/** 文本的 UTF-8 字节数, 用于没有 content-length 时展示解码大小 */
function utf8Bytes(text: string): number {
  let bytes = 0
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index)
    if (code < 0x80) bytes += 1
    else if (code < 0x800) bytes += 2
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4
      index += 1
    } else bytes += 3
  }

  return bytes
}

/** 拦截全局 fetch */
function patchFetch() {
  const original = holder.fetch
  if (typeof original !== 'function') return

  holder.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
    const url = extractUrl(input)
    const method = extractMethod(input, init)
    const start = Date.now()
    const skip = shouldSkip(url) || hasDebugHeader(input, init)

    try {
      const response = await original.call(globalThis, input, init)
      if (!skip) {
        const length = Number(response.headers?.get('content-length') || 0)
        const contentType = response.headers?.get('content-type')
        const encoding = response.headers?.get('content-encoding') || undefined
        const base = {
          time: start,
          method,
          url,
          status: response.status,
          duration: Date.now() - start,
          type: 'fetch',
          size: Number.isFinite(length) ? length : 0,
          decoded: 0,
          encoding
        }

        // 文本响应异步读一份副本, 不阻塞调用方
        if (isTextType(contentType) && (!length || length <= MAX_BODY_BYTES)) {
          void response
            .clone()
            .text()
            .then(text => {
              const decoded = utf8Bytes(text)
              const payload =
                text.length >= MIN_PAYLOAD && text.length <= MAX_PAYLOAD ? text : undefined
              report({
                ...base,
                size: base.size || decoded,
                decoded,
                body: cutBody(text),
                payload
              })
            })
            .catch(() => report(base))
        } else {
          report(base)
        }
      }

      return response
    } catch (error) {
      if (!skip) {
        report({
          time: start,
          method,
          url,
          status: 0,
          duration: Date.now() - start,
          type: 'fetch',
          size: 0,
          decoded: 0,
          error: String(error)
        })
      }

      throw error
    }
  } as typeof fetch
}

/** 拦截 XMLHttpRequest, 兼容 app 内所有 xhr 请求 */
function patchXhr() {
  const xhrProto = globalThis.XMLHttpRequest?.prototype
  if (!xhrProto) return

  const originalOpen = xhrProto.open as (
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) => void
  const originalSend = xhrProto.send as (this: XMLHttpRequest, body?: unknown) => void
  const metas = new WeakMap<XMLHttpRequest, { method: string; url: string; start: number }>()
  const listening = new WeakSet<XMLHttpRequest>()

  xhrProto.open = function (
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) {
    const target = String(url)
    metas.set(this, { method: String(method).toUpperCase(), url: target, start: 0 })

    return originalOpen.call(this, method, url, ...rest)
  } as typeof xhrProto.open

  xhrProto.send = function (this: XMLHttpRequest, body?: unknown) {
    const meta = metas.get(this)
    if (meta && !shouldSkip(meta.url)) {
      meta.start = Date.now()
      if (!listening.has(this)) {
        listening.add(this)
        this.addEventListener('loadend', () => {
          const current = metas.get(this)
          if (!current || !current.start) return
          const start = current.start
          current.start = 0
          let size = 0
          let decoded = 0
          let encoding: string | undefined
          let bodyText: string | undefined
          let payload: string | undefined
          try {
            const text = this.responseText || ''
            // 优先取 content-length: 有 gzip 时它是压缩后的传输大小, 与浏览器 Network 一致
            const headerLength = Number(this.getResponseHeader('content-length') || 0)
            decoded = utf8Bytes(text)
            size = headerLength || decoded
            encoding = this.getResponseHeader('content-encoding') || undefined
            if (isTextType(this.getResponseHeader('content-type'))) {
              bodyText = cutBody(text)
              if (text.length >= MIN_PAYLOAD && text.length <= MAX_PAYLOAD) payload = text
            }
          } catch {}

          report({
            time: start,
            method: current.method,
            url: current.url,
            status: this.status,
            duration: Date.now() - start,
            type: 'xhr',
            size,
            decoded,
            encoding,
            body: bodyText,
            payload,
            error: this.status ? undefined : 'failed'
          })
        })
      }
    }

    return originalSend.call(this, body)
  }

  return true
}

/** 开始捕获请求; 仅 DEV 生效 */
export function startRequestCapture() {
  if (!DEV) return
  if (holder.__RS_REQUEST_CAPTURE__) return

  holder.__RS_REQUEST_CAPTURE__ = true
  patchFetch()
  patchXhr()
}
