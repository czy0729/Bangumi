/*
 * @Author: czy0729
 * @Date: 2026-12-10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 *
 * 开发环境日志上报: 服务可用时只发到调试面板, 不可用时照常打印到终端
 */
import { DEV } from '@src/config'
import { DEBUG_HEADERS, getDeviceInfo, getRenderTraceOrigin, getSession, withTimeout } from './ds'

type Level = 'log' | 'info' | 'warn' | 'error' | 'debug'

interface CapturedLog {
  time: number
  level: Level
  message: string
}

const LEVELS: Level[] = ['log', 'info', 'warn', 'error', 'debug']

/** 日志上报接口 */
const LOG_API = '/api/logs'

/** 攒多久发一批 */
const FLUSH_INTERVAL = 800

/** 服务不可用时的探测间隔 */
const PROBE_INTERVAL = 5000

/** 单次探测超时, 避免网络挂起时一直不打印 */
const PROBE_TIMEOUT = 1500

/** 单次上报超时, 面板卡死时回落到终端 */
const FLUSH_TIMEOUT = 4000

const MAX_BUFFER = 500
const MAX_BATCH = 100
const MAX_MESSAGE = 4000

/** 热更新会重跑模块, 用全局标记避免重复拦截 */
const holder = globalThis as { __RS_LOG_CAPTURE__?: boolean }

const originals: Partial<Record<Level, (...args: unknown[]) => void>> = {}
const buffer: CapturedLog[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null
let probeTimer: ReturnType<typeof setTimeout> | null = null

/** null = 还在探测, true = 服务可用, false = 服务不可用走终端 */
let available: boolean | null = null
let flushing = false

/** 开始捕获 console; 仅在 DEV 且面板可用时接管输出 */
export function startLogCapture() {
  if (!DEV) return
  if (holder.__RS_LOG_CAPTURE__) return

  holder.__RS_LOG_CAPTURE__ = true
  LEVELS.forEach(level => {
    // eslint-disable-next-line no-console
    const original = console[level] as (...args: unknown[]) => void
    originals[level] = original
    // eslint-disable-next-line no-console
    console[level] = (...args: unknown[]) => {
      try {
        capture({ time: Date.now(), level, message: format(args) })
      } catch {}
    }
  })

  void probe()
}

function format(args: unknown[]): string {
  return args
    .map(value => stringify(value))
    .join(' ')
    .slice(0, MAX_MESSAGE)
}

function stringify(value: unknown): string {
  if (typeof value === 'string') return value
  if (value instanceof Error) return value.stack || value.message
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`

  try {
    const text = JSON.stringify(value)

    return text === undefined ? String(value) : text
  } catch {
    return String(value)
  }
}

function capture(log: CapturedLog) {
  if (available === false) {
    print(log)
    return
  }

  buffer.push(log)
  if (buffer.length > MAX_BUFFER) buffer.splice(0, buffer.length - MAX_BUFFER)
  if (available === true) scheduleFlush()
}

function scheduleFlush() {
  if (flushTimer || available !== true) return

  flushTimer = setTimeout(() => {
    flushTimer = null
    void flush()
  }, FLUSH_INTERVAL)
}

async function flush() {
  if (flushing || available !== true || !buffer.length) return

  flushing = true
  const batch = buffer.splice(0, MAX_BATCH)
  let ok = false
  try {
    const response = await withTimeout(
      fetch(`${getRenderTraceOrigin()}${LOG_API}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...DEBUG_HEADERS },
        body: JSON.stringify({
          time: Date.now(),
          session: getSession(),
          device: getDeviceInfo(),
          logs: batch
        })
      }),
      FLUSH_TIMEOUT
    )
    ok = response.ok
  } catch {}

  flushing = false

  if (ok) {
    if (buffer.length) scheduleFlush()
    return
  }

  markUnavailable(batch)
}

/** 服务不在线: 把这批和积压的日志按原级别打印回终端, 并定时重探 */
function markUnavailable(failed: CapturedLog[]) {
  available = false
  failed.forEach(print)
  buffer.splice(0).forEach(print)
  if (!probeTimer) scheduleProbe()
}

function print(log: CapturedLog) {
  originals[log.level]?.(log.message)
}

/** 探测面板是否在线: 在线才接管输出 */
async function probe() {
  try {
    const response = await withTimeout(
      fetch(`${getRenderTraceOrigin()}${LOG_API}/history`, { headers: DEBUG_HEADERS }),
      PROBE_TIMEOUT
    )
    if (!response.ok) throw new Error('unavailable')

    available = true
    if (buffer.length) scheduleFlush()
  } catch {
    available = false
    buffer.splice(0).forEach(print)
    scheduleProbe()
  }
}

function scheduleProbe() {
  if (probeTimer) return

  probeTimer = setTimeout(() => {
    probeTimer = null
    void probe()
  }, PROBE_INTERVAL)
}
