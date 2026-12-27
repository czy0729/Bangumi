/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 单颗星的填充和缩放参数
 */
import type { PropsWithChildren, ReactElement } from 'react'
import type { ViewProps } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

/** MaskedView 的 JSX 属性 */
export type MaskProps = PropsWithChildren<ViewProps & { maskElement: ReactElement }>

export type Props = {
  /** 星级 (1-5) */
  item: number

  /** 连续填充分数 */
  fill: SharedValue<number>

  /** 手动选择的落点星 */
  landing: SharedValue<number>

  press: SharedValue<number>

  /** 本次切换进度 */
  progress: SharedValue<number>
}
