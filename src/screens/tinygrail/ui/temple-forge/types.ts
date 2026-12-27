/*
 * @Author: czy0729
 * @Date: 2026-12-27 14:31:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 圣殿锻造参数
 */
import type { SharedValue } from 'react-native-reanimated'

export type SparkProps = {
  /** 烟花轨迹组 */
  index: number

  /** 火星色 */
  color: string
}

export type Props = {
  /** 当前精炼等级 */
  level: number

  /** 结算阶段 */
  phase: 'charging' | 'lit' | 'dimmed'

  /** 光效时间轴 */
  clock: Pick<SharedValue<number>, 'value'>

  /** 播放结算动画 */
  animated: boolean
}

export type ForgeOptions = Pick<Props, 'phase' | 'animated'> & {
  /** 光效峰值揭晓 */
  onReveal: () => void
}
