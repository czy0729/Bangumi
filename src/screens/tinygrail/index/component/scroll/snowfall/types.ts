/*
 * @Author: czy0729
 * @Date: 2026-12-29 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 飘雪与积雪参数
 */
import type { Props as SkyProps } from '../soft-dust/types'
import type { useSnow, useSnowTarget } from './hooks'

/** 飘雪参数 */
export type Props = SkyProps & Pick<ReturnType<typeof useSnowTarget>, 'target'>

/** 抖落前后的雪面 */
export type SnowDrop = {
  /** 抖落时刻 */
  start: number
  /** 原始雪深 */
  before: number[]
  /** 剩余雪深 */
  after: number[]
}

/** 雪花参数 */
export type FlakeProps = Pick<
  ReturnType<typeof useSnow>,
  'clock' | 'target' | 'width' | 'weather' | 'depth'
> & {
  /** 雪花序号 */
  index: number
}

/** 雪面阴影参数 */
export type ShadeProps = Pick<FlakeProps, 'depth' | 'width'> & {
  /** 阴影序号 */
  index: number
  /** 横向比例 */
  x: number
  /** 阴影半径 */
  radius: number
}
