/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿资产进度阈值
 */
export const PROGRESS = {
  /** 活跃门槛: 献祭量低于此值视为未成殿 */
  inactive: 500,
  /** 低资产门槛 */
  low: 250,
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
