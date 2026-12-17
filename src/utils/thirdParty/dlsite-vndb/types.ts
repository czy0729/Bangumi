/*
 * @Author: czy0729
 * @Date: 2026-05-25 06:58:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 06:00:00
 */
export type VndbScreenshot = {
  id: string
  url: string
  dims: [number, number]
  sexual: number
  violence: number
  thumbnail: string
  thumbnail_dims: [number, number]
}

export type VndbVnResult = {
  id: string
  length_minutes: number
  screenshots: VndbScreenshot[]
}

export type DlsiteImage = {
  url: string
}

/** 外部来源截图 (Getchu / Steam: 缩略图 + 原图) */
export type SourceImage = {
  thumbnail: string
  url: string
}
