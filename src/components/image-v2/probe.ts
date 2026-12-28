/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * CDN 错误探测只查响应状态，超时与明确的 404 / 451 分开处理
 */
import { MAGMA_PROBE_TIMEOUT } from '../image/ds'

import type { TimerBag } from '@utils/throttle'
import type { Props } from './types'

export function probe(
  uri: string,
  headers: Props['headers'],
  timers: TimerBag,
  done: (status: number) => void
) {
  let xhr: XMLHttpRequest | undefined
  let settled = false

  const abort = () => {
    xhr?.abort()
  }
  const finish = (status: number) => {
    if (settled) return
    settled = true
    timers.cancel('probe')
    done(status)
  }
  timers.after(
    MAGMA_PROBE_TIMEOUT,
    () => {
      finish(-1)
      abort()
    },
    'probe'
  )

  const send = (method: 'HEAD' | 'GET') => {
    try {
      const request = new XMLHttpRequest()
      xhr = request
      request.withCredentials = false
      request.open(method, uri, true)
      if (headers) {
        Object.entries(headers).forEach(([key, value]) => request.setRequestHeader(key, value))
      }
      if (method === 'GET') request.setRequestHeader('Range', 'bytes=0-0')
      request.onload = () => {
        if (settled) return
        const status = request.status || 0
        // CDN 不支持 HEAD 时退回只读首字节, 避免下载完整响应体
        if (method === 'HEAD' && (status === 405 || status === 501)) {
          send('GET')
          return
        }
        finish(status)
      }
      request.onerror = () => finish(0)
      request.send(null)
    } catch {
      finish(0)
    }
  }
  send('HEAD')

  return () => {
    if (settled) return
    settled = true
    timers.cancel('probe')
    abort()
  }
}
