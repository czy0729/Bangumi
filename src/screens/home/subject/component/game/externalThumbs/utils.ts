/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 */
import { isNsfwScreenshot } from '@utils/thirdParty/dlsite-vndb'
import { GALLERY_SOURCE_LABELS, GALLERY_SOURCES } from '../ds'

import type { DlsiteImage, SourceImage, VndbScreenshot } from '@utils/thirdParty/dlsite-vndb'
import type { GallerySource } from '../ds'
import type { GalleryImage } from './types'

type ExternalScreenshots = {
  vndb?: VndbScreenshot[]
  dlsite?: DlsiteImage[]
  getchu?: SourceImage[]
  steam?: SourceImage[]
}

/** 把各来源的原始截图整理成画廊统一结构 */
export function buildGalleryImageMap(
  externalScreenshots: ExternalScreenshots,
  nsfw: boolean
): Record<GallerySource, GalleryImage[]> {
  const {
    vndb: vndbScreenshots = [],
    dlsite: dlsiteImages = [],
    getchu: getchuImages = [],
    steam: steamImages = []
  } = externalScreenshots

  return {
    vndb: vndbScreenshots.map(item => ({
      url: item.thumbnail || item.url,
      fullUrl: String(item.url).replace('/sf.t/', '/sf/'),
      nsfw: isNsfwScreenshot(item)
    })),
    dlsite: dlsiteImages.map((item, index) => ({
      url: item.url,
      fullUrl: String(item.url).replace('/sf.t/', '/sf/'),
      nsfw: nsfw && index > 0
    })),
    getchu: getchuImages.map((item, index) => ({
      url: item.thumbnail || item.url,
      fullUrl: String(item.url).replace('/sf.t/', '/sf/'),
      nsfw: nsfw && index > 0
    })),
    steam: steamImages.map(item => ({
      url: item.thumbnail || item.url,
      fullUrl: String(item.url).replace('/sf.t/', '/sf/'),
      nsfw: false
    }))
  }
}

/** 根据当前选中来源整理可展示的截图与来源标签 */
export function getGalleryView(
  imageMap: Record<GallerySource, GalleryImage[]>,
  selectedSource: GallerySource | '',
  isAdvance: boolean
) {
  const availableSources = GALLERY_SOURCES.filter(name => imageMap[name].length > 0)
  const activeSource =
    selectedSource && imageMap[selectedSource].length > 0 ? selectedSource : availableSources[0]
  const images = activeSource ? imageMap[activeSource] : []
  const sourceIndex = availableSources.indexOf(activeSource)
  const segmentData = availableSources.map(
    name => `${GALLERY_SOURCE_LABELS[name]} (${imageMap[name].length})`
  )
  const safeImages =
    activeSource === 'vndb' || isAdvance ? images : images.filter(item => !item.nsfw)
  const previews = safeImages.map(item => ({ url: item.fullUrl }))

  return {
    availableSources,
    activeSource,
    images,
    sourceIndex,
    segmentData,
    safeImages,
    previews
  }
}
