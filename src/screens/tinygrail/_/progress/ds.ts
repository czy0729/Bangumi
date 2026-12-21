/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 圣殿资产进度阈值
 */
import { BAR, STAR_FACET_PATH, STAR_PATH } from '@tinygrail/ui/mark'

export const PROGRESS = {
  /** 活跃门槛: 献祭量低于此值视为未成殿 */
  inactive: 500,
  /** 低资产门槛 */
  low: 250,
  /** 二级塔献祭门槛 */
  sealLevel2: 2500,
  /** 三级塔献祭门槛 */
  sealLevel3: 12500,
  /** 距损坏门槛的裂纹提示范围（股） */
  crackMargin: 50,
  /** 危险比例 */
  dangerRatio: 0.3,
  /** 预警比例 */
  warningRatio: 0.5,
  /** 精炼补偿门槛 */
  bonusRefine: 10,
  /** 超额/精炼补偿判定门槛 */
  bonusAssets: 10,
  /** 最小可见比例 */
  minRatio: 0.06,
  /** 零资产可见比例 */
  zeroRatio: 0.04
} as const

export const MARK = {
  star: STAR_PATH,
  starFacet: STAR_FACET_PATH,
  ...BAR,
  crack: 'M100 1.5L93 2.1 90 1.1 79 2.3 90 1.8 93 3 100 2.4Z',
  split: 'M90 1.1L79 1.9 76 1.2 62 2.6 76 1.8 79 2.6 90 1.8Z M87 1.7L84 3.1 80 4 84.5 3.5 88 1.6Z',
  extension: 'M76 1.2L63 2.2 60 1.5 50 2.5 60 1.9 63 2.8 76 1.8Z'
} as const
