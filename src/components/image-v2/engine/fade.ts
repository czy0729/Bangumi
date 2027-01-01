/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 同一地址仅首次加载播放渐显
 */
import { ensureCacheLimit } from '@utils/cache'
import { DOGE_CDN_IMG_DEFAULT } from '@constants'

export const FADE_DURATION = 180

const shown = new Set<string>()

export function shouldFade(uri: string) {
  return uri !== DOGE_CDN_IMG_DEFAULT && !shown.has(uri)
}

export function markShown(uri: string) {
  if (shown.has(uri)) return
  shown.add(uri)
  ensureCacheLimit(shown, 500)
}
