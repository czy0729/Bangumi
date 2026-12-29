/*
 * @Author: czy0729
 * @Date: 2022-10-19 14:13:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 */
import type { ViewProps } from 'react-native'
import type { ColorValue, ViewStyle, WithViewStyles } from '@types'

export type Props = WithViewStyles<
  Pick<ViewProps, 'accessibilityLabel' | 'accessibilityHint' | 'testID'> & {
    /** 当前显示值 */
    checked?: boolean

    /** 禁用交互 */
    disabled?: boolean

    /** 正在校验，保持已确认值 */
    busy?: boolean

    /** 用户请求的目标值 */
    onChange?: (next: boolean) => void

    /** 轨道宽度，原生端默认 56，Web 默认 52 */
    width?: number

    /** 轨道高度，原生端默认 25，Web 默认 32 */
    height?: number

    /** 开启状态背景色 */
    backgroundActive?: ColorValue

    /** 关闭状态背景色 */
    backgroundInactive?: ColorValue

    /** 开启状态滑块颜色 */
    circleColorActive?: ColorValue

    /** 关闭状态滑块颜色 */
    circleColorInactive?: ColorValue

    /** 滑块自定义样式 */
    circleStyle?: ViewStyle
  }
>
