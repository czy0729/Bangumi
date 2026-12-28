/*
 * @Author: czy0729
 * @Date: 2022-10-19 14:13:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import type { SwitchProps as NativeProps } from 'react-native'
import type { ColorValue, ViewStyle, WithViewStyles } from '@types'

export type Props = WithViewStyles<
  Pick<NativeProps, 'accessibilityLabel' | 'accessibilityHint' | 'testID'> & {
    /** 当前显示值 */
    checked?: boolean

    /** 禁用交互 */
    disabled?: boolean

    /** 正在校验，保持已确认值 */
    busy?: boolean

    /** @deprecated iOS 关闭态背景色 */
    color?: ColorValue

    /** 用户请求的目标值 */
    onChange?: (next: boolean) => void
  }
>

export type NativeSwitchProps = Props & Pick<NativeProps, 'trackColor'>

export type TrackAppearance = {
  /** 容器宽度，默认 52 */
  width?: number

  /** 容器高度，默认 32 */
  height?: number

  /** 开启状态背景色 */
  backgroundActive?: ColorValue

  /** 关闭状态背景色 */
  backgroundInactive?: ColorValue

  /** 开启状态圆圈颜色 */
  circleColorActive?: ColorValue

  /** 关闭状态圆圈颜色 */
  circleColorInactive?: ColorValue

  /** 圆圈自定义样式 */
  circleStyle?: ViewStyle
}

export type WebSwitchProps = Props & TrackAppearance
