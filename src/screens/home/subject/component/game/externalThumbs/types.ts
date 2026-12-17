/*
 * @Author: czy0729
 * @Date: 2026-12-18 06:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 06:00:00
 */
/** 画廊统一图片项 */
export type GalleryImage = {
  /** 缩略图地址 */
  url: string

  /** 原图地址 */
  fullUrl: string

  /** 是否带 R18 遮罩 */
  nsfw: boolean
}
