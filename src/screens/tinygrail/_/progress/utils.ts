/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿资产进度状态与尺寸
 */
import { formatNumber } from '@utils'
import { PROGRESS } from './ds'

import type { ProgressState, Props } from './types'

export function getProgressState({ size = 'md', assets, sacrifices, refine = 0 }: Props) {
  let state: ProgressState = 'healthy'
  let percent = 1
  if (assets === 0) {
    percent = PROGRESS.zeroRatio
    state = 'danger'
  } else if (assets && sacrifices) {
    percent = Math.max(Math.min(assets / sacrifices, 1), PROGRESS.minRatio)
    if (sacrifices < PROGRESS.inactive) {
      state = 'inactive'
    } else if (
      assets > sacrifices ||
      (refine >= PROGRESS.bonusRefine && assets + refine >= sacrifices)
    ) {
      state = 'bonus'
    } else if (assets >= sacrifices) {
      state = 'healthy'
    } else if (assets < PROGRESS.low) {
      state = 'inactive'
    } else if (percent <= PROGRESS.dangerRatio) {
      state = 'danger'
    } else if (percent <= PROGRESS.warningRatio) {
      state = 'warning'
    }
  }

  let text = formatNumber(assets, 0)
  if (size === 'md' || assets !== sacrifices) text += ` / ${formatNumber(sacrifices, 0)}`

  const compact = size === 'xs'
  const textSize = compact ? 9 : size === 'sm' ? 11 : 12
  const height = compact ? 3 : size === 'sm' ? 4 : 5
  return { state, percent, compact, text, textSize, height }
}
