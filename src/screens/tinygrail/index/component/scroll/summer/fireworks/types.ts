/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 夏夜烟花参数
 */
import type { Props as SummerProps } from '../types'
import type { useLandscape } from '../hooks'
import type { createFlight } from './utils'

export type Props = Pick<SummerProps, 'still'> & Pick<ReturnType<typeof useLandscape>, 'time'>

export type Palette = {
  /** 光晕渐变标识 */
  id: string
  /** 火星核心色 */
  core: string
  /** 光晕内层色 */
  inner: string
  /** 光晕中层色 */
  mid: string
  /** 光晕外层色 */
  outer: string
  /** 尾迹外发光色 */
  trail: string
  /** 尾迹亮线色 */
  trailLight: string
  /** 碎火星色 */
  spark: string
  /** 水面倒影色 */
  reflection: string
}

export type ShotProps = Props & {
  /** 本次升空调度 */
  flight: ReturnType<typeof createFlight>
  /** 主烟花或伴随烟花 */
  slot: 0 | 1
  /** 配色 */
  palette: Palette
}

export type RocketHookProps = Pick<ShotProps, 'time' | 'still' | 'flight' | 'slot'>
