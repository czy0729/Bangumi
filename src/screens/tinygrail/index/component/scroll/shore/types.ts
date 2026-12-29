/*
 * @Author: czy0729
 * @Date: 2026-12-29 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 蜻蜓来访与湖岸水纹参数
 */
import type { Props as SnowProps } from '../snowfall/types'
import type { useLakePull, useShore } from './hooks'

/** 湖面来访位姿 */
export type Pose = {
  /** 横坐标 */
  x: number
  /** 纵坐标 */
  y: number
  /** 倾角 */
  tilt: number
  /** 朝向缩放 */
  turn: number
  /** 不透明度 */
  opacity: number
}

/** 来访关键帧 */
export type Frame = Pose & {
  /** 时刻 */
  at: number
  /** 弧线 */
  arc: number
}

/** 点水水滴 */
export type Drop = {
  /** 时刻 */
  at: number
  /** 横坐标 */
  x: number
}

/** 驻足区间 */
export type Rest = {
  /** 开始时刻 */
  start: number
  /** 结束时刻 */
  end: number
  /** 振翅时刻 */
  twitches: number[]
}

/** 一次来访 */
export type Visit = {
  /** 关键帧 */
  frames: Frame[]
  /** 水滴 */
  drops: Drop[]
  /** 驻足区间 */
  rest?: Rest
  /** 振翅周期 */
  beat: number
  /** 是否受惊离场 */
  escape: boolean
  /** 下次来访时刻 */
  next: number
}

/** 湖面场景参数 */
export type Props = SnowProps & Pick<ReturnType<typeof useLakePull>, 'drag'>

/** 湖岸水纹参数 */
export type WaterProps = Pick<Props, 'clock'> &
  Pick<ReturnType<typeof useShore>, 'plan'> & {
    /** 水纹序号 */
    index: number
  }
