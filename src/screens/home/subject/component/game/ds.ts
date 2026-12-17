/*
 * @Author: czy0729
 * @Date: 2026-12-18 06:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 06:27:16
 *
 * 游戏画廊来源配置
 */
export const GALLERY_SOURCES = ['vndb', 'dlsite', 'steam', 'getchu'] as const

export type GallerySource = (typeof GALLERY_SOURCES)[number]

export const GALLERY_SOURCE_LABELS: Record<GallerySource, string> = {
  vndb: 'VNDB',
  dlsite: 'DLsite',
  getchu: 'Getchu',
  steam: 'Steam'
}
