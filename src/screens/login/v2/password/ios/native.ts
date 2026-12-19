/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:41:07
 *
 * iOS IPA 内置原生模块 (modules/bangumi-native-http) 的调用封装
 */
import { hasNativeNoRedirect, nativeNoRedirectRequest } from '@utils/proxy'

import type { LoginResponse } from '../../types'

export { hasNativeNoRedirect }

/**
 * 原生发一次请求, 3xx 已由原生合成 200 + JSON
 *
 * @param config 请求参数
 */
export function nativeRequest(config: {
  url: string
  method: string
  headers: Record<string, string>
  data?: string
}): Promise<LoginResponse> {
  return nativeNoRedirectRequest(config)
}
