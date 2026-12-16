/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 2026 社区年鉴年度配置
 */
import { HOST_WRAPPED } from '@constants'
import { getDomain } from '@utils/proxy/url-utils'
import { buildWrappedUri, isWrappedDomainUri } from '../utils'

import type { WrappedEdition } from '../types'

/** 社区年鉴年份 */
export const WRAPPED_YEAR = '2026'

/** 年鉴首页 */
export const WRAPPED_BASE_URI = `${HOST_WRAPPED}/${WRAPPED_YEAR}/`

/** 社区年鉴域名 */
export const WRAPPED_DOMAIN = getDomain(HOST_WRAPPED).toLowerCase()

/** 2026 社区年鉴报告地址 */
export function getWrappedUri(userId?: string | number) {
  return buildWrappedUri(WRAPPED_BASE_URI, userId)
}

/** 是否 wrapped 同源地址 (支持返回全部年份与站内其它年份页面) */
export function isWrappedUri(uri: string) {
  return isWrappedDomainUri(uri, WRAPPED_DOMAIN)
}

/** 2026 年度接入配置 */
export const WRAPPED_EDITION: WrappedEdition = {
  year: WRAPPED_YEAR,
  baseUri: WRAPPED_BASE_URI,
  isUri: isWrappedUri
}
