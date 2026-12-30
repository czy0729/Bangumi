/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景背景层类型
 */
import type { SharedValue } from 'react-native-reanimated'
import type { useRingAnimation } from '../../auth/hooks'
import type { Scene } from '../types'
import type { Props as SnowProps } from '../snowfall/types'
import type { Props as WindProps } from '../wheat/types'

export type SeededSceneProps = Pick<Props, 'clock' | 'wind' | 'seed'>

export type Props = {
  /** 本次花田或灯海的布局种子 */
  seed: number

  /** 当前场景 */
  scene: Scene

  /** 是否开启动画 */
  allowed: boolean

  /** 背景时钟 */
  clock: SharedValue<number>

  /** 风力状态 */
  wind: WindProps['wind']

  /** 滚动目标状态 */
  target: SnowProps['target']

  /** 松手时刻 */
  release: SharedValue<number>

  /** 暮海升空发射时刻 */
  launch: SharedValue<number>

  /** 黑猫来访进度 */
  visit: SharedValue<number>

  /** 流星动画 */
  meteors: ReturnType<typeof useRingAnimation>['meteors']
}
