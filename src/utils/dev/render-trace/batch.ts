/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09
 *
 * render 记录缓冲, 帧内按组件聚合后统一上报
 */
import { logger } from '../logger'

import type { RenderRecord } from './types'

/** 内存保护上限, 正常单帧远达不到 */
const MAX_BUFFER = 2000

/** 单次请求体积估算上限 (JSON 字符数 × 3 作为 UTF-8 上界), 超过拆成多批 */
const MAX_REQUEST_BYTES = 512 * 1024

/** 上报失败后的重试间隔 */
const RETRY_DELAY = 1000

const DEFAULT_ENDPOINT = 'http://192.168.31.217:9911/api/trace'

const buffer: RenderRecord[] = []
const stats = new Map<string, { count: number; src: string }>()
const sources = new Map<string, string>()
const collisions: string[] = []

let scheduled = false
let sending = false
let retryTimer: ReturnType<typeof setTimeout> | null = null
let endpoint = DEFAULT_ENDPOINT
let warned = false

/** 运行时切换上报地址, 真机用局域网 IP */
export function setRenderTraceEndpoint(url: string) {
  endpoint = url
  warned = false
}

/** 上报服务根地址 (去掉 /api/xxx 部分), 供同服务的其他接口拼接 */
export function getRenderTraceOrigin() {
  return endpoint.replace(/\/api\/[^/]*\/?$/, '')
}

export function getStats() {
  return stats
}

export function getSources() {
  return sources
}

export function getCollisions() {
  return collisions
}

export function resetStats() {
  stats.clear()
}

/** 估算记录体积: JSON 字符数 × 3, 作为 UTF-8 字节数上界 */
function sizeOf(record: RenderRecord) {
  return JSON.stringify(record).length * 3
}

/** 写入一条记录, 同一批次内延迟上报 */
export function push(record: RenderRecord) {
  const known = sources.get(record.key)
  if (record.src && !known) sources.set(record.key, record.src)
  if (record.src && known && known !== record.src) {
    const line = `${record.key} (${known}) (${record.src})`
    if (!collisions.includes(line)) collisions.push(line)
  }

  const stat = stats.get(record.key)
  if (stat) stat.count += 1
  else stats.set(record.key, { count: 1, src: record.src })

  buffer.push(record)
  if (buffer.length > MAX_BUFFER) {
    const removed = buffer.splice(0, buffer.length - MAX_BUFFER)
    logger.purple('render-trace', `缓冲区超过 ${MAX_BUFFER} 条, 丢弃最旧 ${removed.length} 条`)
  }

  schedule()
}

function schedule() {
  if (scheduled || sending) return

  scheduled = true
  setTimeout(flush, 0)
}

function scheduleRetry() {
  if (retryTimer) return

  retryTimer = setTimeout(() => {
    retryTimer = null
    schedule()
  }, RETRY_DELAY)
}

async function post(records: RenderRecord[]) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ time: Date.now(), records })
    })

    return response.ok
  } catch {
    return false
  }
}

async function send(records: RenderRecord[]) {
  let index = 0
  while (index < records.length) {
    let bytes = 0
    let end = index
    while (end < records.length) {
      const size = sizeOf(records[end])
      if (end > index && bytes + size > MAX_REQUEST_BYTES) break

      bytes += size
      end += 1
    }

    const ok = await post(records.slice(index, end))
    if (!ok) {
      // 未确认的部分放回队首, 稍后重试, 避免静默丢失
      buffer.unshift(...records.slice(index))
      if (!warned) {
        warned = true
        logger.purple('render-trace', `上报失败, ${RETRY_DELAY}ms 后重试: ${endpoint}`)
      }

      scheduleRetry()
      return
    }

    warned = false
    index = end
  }
}

function flush() {
  scheduled = false
  if (sending || !buffer.length || typeof fetch !== 'function') return

  const records = buffer.splice(0, buffer.length)
  sending = true
  void send(records).finally(() => {
    sending = false
    if (buffer.length && !retryTimer) schedule()
  })
}
