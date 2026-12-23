/*
 * @Author: czy0729
 * @Date: 2026-12-23 17:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 角色等级背景色
 */
import { _ } from '@stores'
import { LEVEL_FIXED_BG } from './theme'

import type { ColorValue } from '@types'

/** 等级背景颜色 */
export function getLevelBackground(level: number): ColorValue {
  switch (level) {
    case 0:
      return LEVEL_FIXED_BG.zero

    case 1:
      return _.colorBid

    case 2:
      return _.colorPrimary

    case 3:
      return LEVEL_FIXED_BG.three

    case 4:
      return _.colorWarning

    case 5:
      return _.colorMain

    default:
      return _.colorAsk
  }
}
