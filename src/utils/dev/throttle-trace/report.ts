/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流事件缓冲与批量上报
 */
import {
  DEBUG_HEADERS,
  getDeviceInfo,
  getRenderTraceOrigin,
  getSession,
  withTimeout
} from '../render-trace/ds'

import type { ThrottleTraceRecord } from './types'

/** 批量上报接口 */
const API = '/api/throttle'

/** 同批次合并窗口 */
const FLUSH_INTERVAL = 600

/** 单次上报超时 */
const SEND_TIMEOUT = 5000

/** 缓冲上限 / 单批上限 */
const MAX_BUFFER = 1000
const MAX_BATCH = 50

/** 失败后的重试间隔 */
const RETRY_DELAY = 1000

const buffer: ThrottleTraceRecord[] = []
let timer: ReturnType<typeof setTimeout> | null = null
let flushing = false

function schedule(delay: number = FLUSH_INTERVAL) {
  if (timer) return

  timer = setTimeout(() => {
    timer = null
    void flush()
  }, delay)
}

export function pushRecord(record: ThrottleTraceRecord) {
  buffer.push(record)
  if (buffer.length > MAX_BUFFER) buffer.splice(0, buffer.length - MAX_BUFFER)
  schedule()
}

async function sendBatch(events: ThrottleTraceRecord[]) {
  try {
    await withTimeout(
      fetch(`${getRenderTraceOrigin()}${API}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...DEBUG_HEADERS },
        body: JSON.stringify({
          time: Date.now(),
          session: getSession(),
          device: getDeviceInfo(),
          events
        })
      }),
      SEND_TIMEOUT
    )

    return true
  } catch {
    return false
  }
}

async function flush() {
  if (flushing || !buffer.length) return

  flushing = true
  const events = buffer.splice(0, MAX_BATCH)
  const ok = await sendBatch(events)
  if (!ok) {
    buffer.unshift(...events)
    if (buffer.length > MAX_BUFFER) buffer.splice(0, buffer.length - MAX_BUFFER)
  }

  flushing = false
  if (buffer.length) schedule(ok ? FLUSH_INTERVAL : RETRY_DELAY)
}
