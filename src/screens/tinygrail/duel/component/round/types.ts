/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:50
 *
 * 单回合组件参数
 */
import type { Animated } from 'react-native'
import type { DuelCardAction, DuelRoundData, DuelRoundPlayer } from '../../types'

export type Props = {
  /** 回合数据 */
  data: DuelRoundData

  /** 揭晓动画进度，不传表示静态展示 */
  progress?: Animated.Value

  /** 展示的交锋路数，默认按双方出牌数与克制结果取最大 */
  lanes?: number

  /** 是否正在播放揭晓动画 */
  revealing?: boolean

  /** 是否展示回合标题 */
  showTitle?: boolean
}

export type ActionItemProps = {
  /** 出牌数据，空位不渲染内容 */
  action?: DuelCardAction

  /** 是否为对手（右对齐） */
  enemy?: boolean
}

export type StatsProps = {
  /** 一方结算数据 */
  player?: DuelRoundPlayer

  /** 是否为历史回合（展示剩余血量而非动画占位） */
  history: boolean
}
