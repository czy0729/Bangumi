/*
 * @Author: czy0729
 * @Date: 2022-08-06 12:21:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 12:00:00
 *
 * 使用 new XMLHttpRequest 的请求
 */
import { applyProxy, logProxy } from '@utils/proxy'
import { WEB } from '@constants/device'
import { HOST, HOST_CDN, HOST_NAME } from '@constants/host'
import { FROZEN_FN } from '@constants/init'
import { syncUserStore } from '../async'
import { loading } from '../ui'
import { urlStringify } from '../utils'
import { FETCH_TIMEOUT, SubmitInterruptedError } from './ds'
import { checkDenied, err, log } from './utils'

import type { XHRArgs, XHRCustomArgs } from './types'

/** 带登录信息的 XMLHttpRequest */
export function xhr(
  args: XHRArgs,
  success: (responseText?: string, request?: XMLHttpRequest) => void = FROZEN_FN,
  fail: (request: XMLHttpRequest, reason: 'http' | 'unknown') => void = FROZEN_FN
) {
  const { method = 'POST', url, data = {}, noConsole } = args || {}
  checkDenied(url, false)

  const userStore = syncUserStore()
  const { cookie: userCookie, userAgent } = userStore.userCookie

  const headers: Record<string, string> = {
    'Content-Type': 'application/x-www-form-urlencoded',
    Cookie: userCookie,
    'User-Agent': userAgent,
    Host: HOST_NAME,
    'accept-encoding': 'gzip, deflate'
  }
  const isHtml = url.includes(HOST) && !url.includes('api.')
  const proxyResult = applyProxy(url, headers, isHtml)
  const requestUrl = proxyResult.url
  const requestHeaders = proxyResult.headers
  logProxy('xhr', proxyResult.proxyType, url, requestUrl)

  const request = new XMLHttpRequest()
  request.open(method, requestUrl)
  request.withCredentials = false
  if (args.timeout) request.timeout = args.timeout
  Object.keys(requestHeaders).forEach(key => {
    request.setRequestHeader(key, requestHeaders[key])
  })

  const body = urlStringify(data)
  const hide = noConsole ? 0 : loading()
  let settled = false
  const finish = (result: 'success' | 'http' | 'unknown') => {
    if (settled) return
    settled = true
    if (hide) hide()
    if (result === 'success') {
      success(request.responseText, request)
    } else {
      fail(request, result)
      err('xhr', 'fail:', { requestUrl })
    }
  }
  const complete = () => finish(request.status === 200 ? 'success' : 'http')
  if (args.timeout) {
    // RN 在 timeout/error 前先派发 DONE，此时可能仍保留响应头的 200。
    const interrupted = () => finish('unknown')
    request.onload = complete
    request.onerror = interrupted
    request.ontimeout = interrupted
    request.onabort = interrupted
  } else {
    request.onreadystatechange = () => {
      if (request.readyState === 4) complete()
    }
  }

  try {
    request.send(body)
  } catch (error) {
    if (!settled && hide) hide()
    settled = true
    throw error
  }
}

/** HTTP 200 返回原文，明确失败返回 null，传输中断时提交结果未知。 */
export function xhrSubmit(args: Pick<XHRArgs, 'url' | 'data'>): Promise<string | null> {
  return new Promise((resolve, reject) => {
    try {
      xhr(
        { ...args, timeout: FETCH_TIMEOUT },
        (text = '') => resolve(text),
        (_, reason) => {
          if (reason === 'unknown') reject(new SubmitInterruptedError())
          else resolve(null)
        }
      )
    } catch {
      resolve(null)
    }
  })
}

/** 自定义 XHR */
export function xhrCustom(args: XHRCustomArgs): Promise<{ _response: string }> {
  const {
    method = 'GET',
    url,
    data,
    headers = {},
    responseType,
    withCredentials = false,
    showLog = true
  } = args || {}

  checkDenied(url, true)

  const isHtml = url.includes(HOST) && !url.includes('api.')
  const proxyResult = applyProxy(url, headers, isHtml)
  const requestUrl = proxyResult.url
  const requestHeaders = proxyResult.headers
  logProxy('xhrCustom', proxyResult.proxyType, url, requestUrl)

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()

    request.onreadystatechange = () => {
      if (request.readyState !== 4) return

      /** web 端 XHR 被展开成普通对象, 响应体额外挂在 _response 上 */
      const responseText =
        (request as XMLHttpRequest & { _response?: string })._response || request.responseText

      if (request.status === 200 || request.status === 201) {
        /** 原生端返回 XHR 本体, 与 web 端的 _response 取值方式保持兼容 */
        resolve(
          (WEB ? { ...request, _response: responseText } : request) as unknown as {
            _response: string
          }
        )
        return
      }

      err('xhrCustom', 'error:', {
        status: request.status,
        requestUrl,
        responseText
      })
      reject(new TypeError(String(request.status)))
    }

    request.onerror = () => {
      reject(new TypeError('xhrCustom onError'))
    }

    request.ontimeout = () => {
      reject(new TypeError('xhrCustom onTimeout'))
    }

    request.onabort = () => {
      reject(new TypeError('xhrCustom onAbort'))
    }

    request.open(method, requestUrl, true)
    request.timeout = FETCH_TIMEOUT
    request.withCredentials = withCredentials
    if (responseType) request.responseType = responseType

    if (url.includes(HOST_CDN) && !requestHeaders.Referer) requestHeaders.Referer = HOST

    Object.keys(requestHeaders).forEach(key => {
      request.setRequestHeader(key, requestHeaders[key])
    })

    const body = data
      ? typeof data === 'string'
        ? JSON.stringify(data)
        : urlStringify(data as Record<string, string | number | boolean>)
      : null
    request.send(body)

    if (showLog) log('xhrCustom', { requestUrl })
  })
}

/** 带超时兜底的请求默认超时 (毫秒) */
const XHR_TIMEOUT = 8000

/**
 * 带超时兜底的请求: XHR 在部分平台失败时可能不触发任何回调, 超时与失败同义 (不要改成重试)
 * */
export function xhrTimeout(
  url: string,
  timeout: number = XHR_TIMEOUT,
  headers?: Record<string, string>
) {
  let timer: ReturnType<typeof setTimeout> | undefined

  return Promise.race([
    xhrCustom({ url, headers }),
    new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error('xhr timeout')), timeout)
    })
  ]).finally(() => clearTimeout(timer))
}

/**
 * 延迟探测, 失败与超时返回 0
 *
 * @param url 请求地址
 * @param headers 额外请求头
 * @param timeout 超时 (毫秒)
 * @param until 结算时机: headers 收到响应头即结束, complete 等响应体下载完
 */
export function ping(
  url: string,
  headers: Record<string, string> = {},
  timeout: number = 3000,
  until: 'headers' | 'complete' = 'complete'
): Promise<number> {
  return new Promise(resolve => {
    const start = Date.now()
    const xhr = new XMLHttpRequest()
    let settled = false

    /** HEADERS_RECEIVED 与 DONE, 用 >= 兼容跳过中间状态的实现 */
    const targetReadyState = until === 'headers' ? 2 : 4

    const finish = (latency: number) => {
      if (settled) return

      settled = true
      resolve(latency)
      xhr.abort()
    }

    xhr.onreadystatechange = () => {
      if (xhr.readyState < targetReadyState) return

      finish(xhr.status === 200 ? Date.now() - start : 0)
    }

    xhr.onerror = () => finish(0)
    xhr.ontimeout = () => finish(0)

    try {
      xhr.open('GET', url, true)
      xhr.timeout = timeout
      xhr.withCredentials = false

      Object.keys(headers).forEach(key => {
        xhr.setRequestHeader(key, headers[key])
      })

      xhr.send()
    } catch {
      /** 非法地址等同步异常按失败处理, 不向调用方抛 */
      finish(0)
    }
  })
}
