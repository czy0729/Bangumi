/*
 * @Author: czy0729
 * @Date: 2026-12-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 金沙涟漪参数
 */
import type { Props as EdgeProps } from '../snowfall/types'
import type { KEYS } from './ds'
import type { useEdge, useWind } from './hooks'

/** 金沙涟漪参数 */
export type Props = Pick<EdgeProps, 'clock'>

/** 沙粒键 */
export type Key = (typeof KEYS)[number]

/** 沙粒点 */
export type Point = {
  /** 横坐标 */
  x: number
  /** 纵坐标 */
  y: number
  /** 路径 */
  path: string
}

/** 沙粒分组 */
export type DuneLayer = {
  /** 原始点集 */
  points: Point[]
  /** 路径 */
  path: string
}

/** 波带 */
export type Dune = {
  /** 相位 */
  phase: number
  /** 是否远景 */
  far: boolean
  /** 尘埃层 */
  dust: DuneLayer
  /** 金粒层 */
  gold: DuneLayer
  /** 亮粒层 */
  spark: DuneLayer
}

/** 波带动画参数 */
export type WaveProps = {
  /** 波动状态 */
  state: ReturnType<typeof useWind>
  /** 波带 */
  dune: Dune
}

/** 卡边沙粒参数 */
export type GrainProps = Pick<ReturnType<typeof useEdge>, 'contact'> & {
  /** 沙粒序号 */
  index: number
}
