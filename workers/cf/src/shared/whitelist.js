/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * Worker 上游资源路径白名单 (lain 图片 / bgm.tv 图片)
 */

/** 是否允许的 lain 图片路径 */
export function isAllowedLainPath(path) {
  if (!path || path.includes('%') || path.includes('..') || path.includes('//')) return false
  const match = path.match(/^\/(?:r\/[A-Za-z0-9]+\/)?pic\/([A-Za-z0-9._~/-]+)$/)
  return !!match && !match[1].endsWith('/')
}

/** 是否允许的 bgm.tv 图片路径 */
export function isAllowedBgmPath(path) {
  if (!path || path.includes('%') || path.includes('..') || path.includes('//')) return false
  return /^\/img\/[A-Za-z0-9._~/-]+\.(?:gif|png|jpe?g|webp|svg)$/i.test(path)
}
