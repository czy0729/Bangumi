/*
 * @Author: czy0729
 * @Date: 2026-12-09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 *
 * 调试面板常量
 */
import {
  ANDROID,
  DEVICE_MODEL_NAME,
  IOS,
  VERSION_CODE,
  VERSION_GITHUB_RELEASE
} from '@constants/env'

/** 调试服务请求标记: 请求捕获据此跳过自身上报, 不再依赖 URL 猜测 */
export const DEBUG_HEADERS: Record<string, string> = { 'x-debug-panel': '1' }

/** 默认上报地址, 真机可用 rtApi.endpoint 切换为局域网 IP */
const DEFAULT_ENDPOINT = 'http://192.168.31.217:9911/api/trace'

let endpoint = DEFAULT_ENDPOINT

/** 运行时切换上报地址 */
export function setRenderTraceEndpoint(url: string) {
  endpoint = url
}

/** 当前上报地址 */
export function getRenderTraceEndpoint() {
  return endpoint
}

/** 上报服务根地址 (去掉 /api/xxx 部分), 供同服务的其他接口拼接 */
export function getRenderTraceOrigin() {
  return endpoint.replace(/\/api\/[^/]*\/?$/, '')
}

/** 本次 App 会话标识, 与 render trace 共用 */
export function getSession(): number {
  const holder = globalThis as { __RT_SESSION__?: number }
  if (!holder.__RT_SESSION__) holder.__RT_SESSION__ = Date.now()

  return holder.__RT_SESSION__
}

/** 给请求加超时, 兼容没有 AbortController 的运行时 */
export function withTimeout<T>(request: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    request.then(
      value => {
        clearTimeout(timer)
        resolve(value)
      },
      error => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })
}

/** 上报附带的设备信息 */
export function getDeviceInfo() {
  return {
    platform: IOS ? 'ios' : ANDROID ? 'android' : 'web',
    version: VERSION_GITHUB_RELEASE,
    code: VERSION_CODE,
    model: DEVICE_MODEL_NAME
  }
}
