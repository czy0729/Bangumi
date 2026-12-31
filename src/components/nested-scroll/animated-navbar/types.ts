/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:55:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import type { DerivedValue } from 'react-native-reanimated'
import type { OverflowComponents } from '../types'

export type Props = {
  /** 状态栏高度 */
  statusBarHeight: number

  /** 导航栏高度 */
  headerHeight: number

  /** 导航栏透明度 */
  headerOpacity: DerivedValue<number>
} & OverflowComponents
