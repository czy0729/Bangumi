/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 06:30:00
 *
 * 圆环进度的类型定义 (Props 与内部类型别名)
 */
import type { Animated } from 'react-native'
import type { ViewStyle } from '@types'

export type Props = {
  /** 圆环直径 */
  size?: number

  /** 线宽 */
  strokeWidth?: number

  /**
   * 进度百分比 (0-100 整数)
   * 传 null / undefined / 非法值即进入不确定态: 空环匀速旋转, 不显示数字
   * (服务端无 content-length、命中缓存不回调、Web 端等拿不到真实进度的场景)
   * 变化时进度弧分段过渡到新值
   * */
  percent?: number | null

  /** 进度弧颜色 (轨道为其降透明度版本) */
  color?: string

  /** 中心数字字号 */
  textSize?: number

  /**
   * 是否显示中心百分比数字, 默认 true
   * 传 false 时确定态也只画进度弧 (不确定态本来就不显示数字), 适合只想要进度感、不需要具体数值的场景
   * 注意: Web 端为 ActivityIndicator 降级, 该属性无意义
   * */
  showText?: boolean

  /**
   * 显隐交给组件, 默认 false
   * 开启后未收到目标与走满 100% 并静止这两个阶段都不渲染, 目标回到 100% 以下时重新显示
   * */
  autoHide?: boolean

  /** 容器样式 */
  style?: ViewStyle
}

/** 旋转插值 (挂到 transform rotate; 确定态恒为 0deg) */
export type SpinInterpolation = Animated.AnimatedInterpolation<string>

/** 单段过渡的播放器: 结束回调 finished 为 false 表示被打断, 返回该段的打断函数 */
export type TransitionRun = (
  to: number,
  duration: number,
  onEnd: (finished: boolean) => void
) => () => void

/** 串行过渡队列的依赖 */
export type TransitionQueueOptions = {
  /** 直接写入展示值 (跳变) */
  set: (value: number) => void

  /** 单段过渡的播放器 */
  run: TransitionRun

  /** 静止 (无播放、无待播) 时回调, 参数为静止进度 */
  onSettled: (value: number) => void
}

/** 串行过渡队列 */
export type TransitionQueue = {
  /** 推入目标进度: 空闲时立即过渡, 播放中则合并为下一段终点 (后到覆盖先到) */
  push: (target: number) => void

  /** 打断当前过渡, 直接跳到目标进度 */
  jump: (target: number) => void

  /** 打断当前过渡并丢弃待播目标 (卸载清理) */
  stop: () => void
}

/** 进度弧过渡的参数 */
export type UseProgressTransitionOptions = Required<Pick<Props, 'percent'>> &
  Pick<Props, 'autoHide' | 'showText'> & {
    /** 周长, 作为弧长插值的 0% 端点 */
    circumference: number
  }

/** 进度弧过渡的返回值 */
export type ProgressTransition = {
  /** 进度弧的 dashoffset 插值 (0% 隐藏, 100% 整圈) */
  dashOffset: Animated.AnimatedInterpolation<number>

  /** 中心文案显示的整数进度 (随弧走) */
  displayPercent: number

  /** 是否不渲染 (autoHide 下未收到目标, 或已走满 100%) */
  hidden: boolean
}
