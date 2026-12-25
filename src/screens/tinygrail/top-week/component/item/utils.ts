/*
 * @Author: czy0729
 * @Date: 2026-12-25 09:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 塔图卡片尺寸计算
 */
import {
  BADGE_AREA_HEIGHT,
  COVER_ASPECT,
  COVER_MAX_WIDTH,
  COVER_MIN_WIDTH,
  COVER_SIDE_GAP,
  INFO_BLOCK_HEIGHT,
  ITEM_PADDING,
  SHADE_HEIGHT_RATIO,
  SHADE_MIN_HEIGHT
} from './ds'

export type ItemSize = 'lg' | 'md' | 'sm' | 'xs'

/** 按原拼格列宽计算紧凑 3:4 塔图尺寸、遮罩高、徽标区高与卡片总高 */
export function getCoverLayout(size: ItemSize, screenWidth: number) {
  const key = size === 'lg' ? 'lg' : size === 'md' ? 'md' : 'cell'
  const ratio = key === 'lg' ? 1 : key === 'md' ? 0.5 : 1 / 3
  const available = Math.floor(screenWidth * ratio - COVER_SIDE_GAP[key])
  const width = Math.max(COVER_MIN_WIDTH, Math.min(COVER_MAX_WIDTH[key], available))
  const height = Math.round(width * COVER_ASPECT)
  const shadeHeight = Math.max(SHADE_MIN_HEIGHT, Math.round(height * SHADE_HEIGHT_RATIO))

  return {
    width,
    height,
    shadeHeight,
    badgeHeight: BADGE_AREA_HEIGHT[key],
    itemHeight: height + INFO_BLOCK_HEIGHT[key] + ITEM_PADDING * 2
  }
}