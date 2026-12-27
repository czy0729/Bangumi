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

  /** 是否为此前回合 */
  history?: boolean

  /** 是否展示回合标题 */
  showTitle?: boolean
}

export type ActionItemProps = {
  /** 出牌数据，空位不渲染内容 */
  action?: DuelCardAction

  /** 是否为对手（右对齐） */
  enemy?: boolean

  /** 本路克制方 */
  winning?: boolean
}

export type StatsProps = Required<Pick<Props, 'history'>> & {
  /** 一方结算数据 */
  player?: DuelRoundPlayer
}
