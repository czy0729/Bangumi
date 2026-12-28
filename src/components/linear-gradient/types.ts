/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 全局线性渐变组件的类型定义
 */
import type {
  LinearGradient as ExpoLinearGradient,
  LinearGradientProps
} from 'expo-linear-gradient'

/** 解析后的 RGBA 颜色 */
export type RGBA = {
  /** 红 0~255 */
  r: number

  /** 绿 0~255 */
  g: number

  /** 蓝 0~255 */
  b: number

  /** 透明度 0~1 */
  a: number
}

/** 解析后的 HSL 颜色 */
export type HSL = {
  /** 色相 0~360 */
  h: number

  /** 饱和度 0~1 */
  s: number

  /** 亮度 0~1 */
  l: number
}

/** 线性渐变 Props */
export type Props = Omit<LinearGradientProps, 'colors' | 'locations'> & {
  /** 渐变颜色列表, 至少 2 个 */
  colors: readonly string[]

  /** 色标位置, 与 colors 等长且严格递增; 不传则均分 */
  locations?: readonly number[] | null

  /** 色相差较大时沿色相短路线插值, 默认 true */
  hue?: boolean

  /** 原样使用色标, 跳过颜色插值与细分 */
  rawStops?: boolean
}

/** 渐变计算后的色标 */
export type GradientStops = {
  /** 插值后的颜色序列 */
  colors: [string, string, ...string[]]

  /** 插值后的位置序列, 无法解析时原样透传 */
  locations: [number, number, ...number[]] | null
}

/** 线性渐变实例引用 */
export type LinearGradientRef = ExpoLinearGradient
