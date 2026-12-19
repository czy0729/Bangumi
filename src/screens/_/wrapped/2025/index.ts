/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 05:13:42
 *
 * 2025 年鉴年度模块出口
 */
import { transformAward2025HTML } from './transform'
import { AWARD_2025_BASE_URI, AWARD_2025_YEAR, isAward2025Uri } from './ds'

import type { WrappedEdition } from '../types'

export * from './ds'
export * from './transform'

/** 2025 年鉴接入配置 */
export const AWARD_2025_EDITION: WrappedEdition = {
  year: AWARD_2025_YEAR,
  baseUri: AWARD_2025_BASE_URI,
  isUri: isAward2025Uri,
  transformHtml: transformAward2025HTML,
  freezeOnBlur: false,
  pauseOnBlur: true,
  safeAreaBackground: '#000',
  statusBarIntent: 'light'
}
