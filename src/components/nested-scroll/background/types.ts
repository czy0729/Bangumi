/*
 * @Author: czy0729
 * @Date: 2026-03-14 06:01:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import type { PropsWithChildren } from 'react'
import type { SharedValue } from 'react-native-reanimated'

export type Props = PropsWithChildren<{
  /** 背景高度 */
  height: number

  /** 外层滚动偏移 */
  scroll: SharedValue<number>
}>
