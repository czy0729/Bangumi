/*
 * @Author: czy0729
 * @Date: 2026-12-29 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 星尘色系与参数
 */
import type { Clock } from '../types'

/** 星点色系 */
export type StarRole =
  | 'deepBlue'
  | 'deepViolet'
  | 'dustSilver'
  | 'dustGold'
  | 'brightWarm'
  | 'brightCool'

/** 星点分组 */
export type StarGroup = {
  /** 分组 id */
  id: string
  /** 色系 */
  role: StarRole
  /** 星点路径 */
  path: string
  /** 描边宽度 */
  width: number
  /** 基础亮度 */
  base: number
  /** 峰值亮度 */
  peak: number
  /** 闪烁频率 */
  rate: number
  /** 调制频率 */
  mod: number
  /** 相位 */
  phase: number
  /** 闪烁锐度 */
  sharp: number
}

/** 星空参数 */
export type Props = {
  /** 首页时钟 */
  clock: Clock
}

/** 闪烁星组参数 */
export type TwinkleProps = Props & {
  /** 分组 */
  group: StarGroup

  /** 描边色 */
  color: string
}
