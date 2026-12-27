/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-12 05:04:28
 */
import type { PropsWithChildren, ReactNode } from 'react'
import type { SharedValue } from 'react-native-reanimated'
import type { ViewStyle, WithViewStyles } from '@types'

export type FadeMotion = {
  mask: SharedValue<number>
  foreground: SharedValue<number>
}

export type Props = PropsWithChildren<
  WithViewStyles<{
    /** 首次出现时是否播放进入动画, 默认 false */
    animateAppear?: boolean

    /** 动画类型 */
    animationType?: 'none' | 'slide-up' | 'slide-down' | 'fade'

    /** fade 分层容器, 静态显示时不传动画进度 */
    renderSurface?: (children: ReactNode, motion?: FadeMotion) => ReactNode

    /** 动画时长 (ms), 默认 300 */
    animationDuration?: number

    /** 聚焦输入时整体上移 */
    focus?: boolean

    /** 点击遮罩是否关闭, 默认 true */
    maskClosable?: boolean

    /** 内容容器的 pointerEvents, 需要点击穿透到遮罩时可传 box-none */
    contentPointerEvents?: 'auto' | 'box-none' | 'box-only' | 'none'

    /** 遮罩样式 */
    maskStyle?: ViewStyle

    /** 动画结束回调 */
    onAnimationEnd?: (visible: boolean) => void

    /** 关闭回调 */
    onClose?: () => void

    /** 是否显示, 默认 false */
    visible?: boolean

    /** 外层容器样式 */
    wrapStyle?: ViewStyle
  }>
>
