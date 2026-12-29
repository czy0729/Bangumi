/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景叠加层类型
 */
import type { SharedValue } from 'react-native-reanimated'
import type { Scene } from '../types'
import type { Props as SnowProps } from '../snowfall/types'
import type { Props as WindProps } from '../wheat/types'

export type Props = {
  /** 当前场景 */
  scene: Scene

  /** 是否开启动画 */
  allowed: boolean

  /** 首页时钟 */
  clock: SharedValue<number>

  /** 背景时钟 */
  backdropClock: SharedValue<number>

  /** 风力状态 */
  wind: WindProps['wind']

  /** 滚动目标状态 */
  target: SnowProps['target']

  /** 松手时刻 */
  release: SharedValue<number>

  /** 发车时刻 */
  departure: SharedValue<number>

  /** 黑猫来访进度 */
  visit: SharedValue<number>

  /** 湖面下拉信号 */
  drag: SharedValue<number>
}
