/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 页头图标按钮类型
 */
import type { StyleProp, ViewStyle } from 'react-native'
import type { IconfontNames } from '@types'

export type Props = {
  name: IconfontNames | 'sacrifice' | 'kline' | 'deal' | 'starLogs'
  onPress: () => void
  size?: number
  /** 无障碍标签 */
  accessibilityLabel?: string
  /** 最右侧图标传入, 追加统一右端边距 */
  last?: boolean
  style?: StyleProp<ViewStyle>
}
