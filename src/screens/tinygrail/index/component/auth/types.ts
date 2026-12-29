/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 */
import type { LayoutRectangle } from 'react-native'
import type { useRingAnimation } from './hooks'

export type CoverSize = Pick<LayoutRectangle, 'width' | 'height'>

export type Props = {
  /** 头像星阵各层动效 */
  ring: ReturnType<typeof useRingAnimation>['ring']

  /** 极简主题宝石时钟 */
  gemClock?: ReturnType<typeof useRingAnimation>['clock']
}
