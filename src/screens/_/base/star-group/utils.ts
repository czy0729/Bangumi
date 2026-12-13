/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 *
 * 评分按钮组纯计算
 */
import type { StarType } from './types'

/** 0-10 分转星星图标 */
export function getStarType(value: number, item: number): StarType {
  if (value / 2 >= item) return 'md-star'
  if (value / 2 >= item - 0.5) return 'md-star-half'

  return 'md-star-outline'
}
