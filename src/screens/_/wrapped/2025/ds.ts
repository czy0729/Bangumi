/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:56:31
 *
 * 2025 年鉴配置与地址识别
 */
import { getDomain, getPathname } from '@utils/proxy/url-utils'
import { HOST } from '@constants'
import { WRAPPED_BGM_HOSTS } from '../utils'

/** 年鉴年份 */
export const AWARD_2025_YEAR = '2025'

/** 年鉴首页 */
export const AWARD_2025_BASE_URI = `${HOST}/award/${AWARD_2025_YEAR}`

/** 年鉴代理路径前缀, 与 workers/cf/lain.js 一致 */
export const AWARD_2025_PROXY_PREFIX = '/award/2025'

/** 是否 2025 年鉴地址 (首页与获奖页) */
export function isAward2025Uri(uri: string) {
  if (!uri) return false

  const host = getDomain(uri).toLowerCase()
  if (!WRAPPED_BGM_HOSTS.includes(host)) return false

  const pathname = getPathname(uri).replace(/\/+$/, '')
  return pathname === `/award/${AWARD_2025_YEAR}` || pathname === `/award/${AWARD_2025_YEAR}/winner`
}
