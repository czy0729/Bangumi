/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 */
import type { GalleryImage } from '../externalThumbs/types'

export type Props = {
  /** 图片项 */
  item: GalleryImage

  /** 图片下标 */
  index: number

  /** 是否高级用户 (决定 R18 缩略图是否模糊) */
  isAdvance: boolean

  /** 点击回调 */
  onPress: () => void
}
