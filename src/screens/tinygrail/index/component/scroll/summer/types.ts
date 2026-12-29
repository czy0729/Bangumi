/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:30:00
 *
 * 夏夜流萤参数
 */
import type { DerivedValue, SharedValue } from 'react-native-reanimated'
import type { Props as WindProps } from '../wheat/types'
import type { Moon, Sky } from './landscape'
import type { FIREFLIES } from './utils'

export type Props = WindProps & {
  /** 静态夜景 */
  still: boolean
}

export type FlyProps = WindProps & {
  /** 萤火位置与闪烁相位 */
  fly: (typeof FIREFLIES)[number]
}

export type GrassProps = WindProps & {
  /** 河堤方位 */
  side: 'left' | 'right'
}

export type CloudProps = {
  /** 场景秒帧 */
  seconds: DerivedValue<number>
  /** 天气参数 */
  sky: Sky
  /** 是否近岸 */
  near: boolean
  /** 云序号 */
  index: number
  /** 当前月亮位置与可见度 */
  moon: DerivedValue<Moon>
  /** 云层受光慢速时钟 */
  slow: SharedValue<number>
}

export type StarProps = {
  /** 星星闪烁慢速时钟 */
  clock: SharedValue<number>
  /** 星星位置、亮度和闪烁相位 */
  star: Sky['stars'][number]
}

export type StarsProps = Pick<StarProps, 'clock'> & {
  /** 星星列表 */
  stars: Sky['stars']
}

export type PerchState = {
  /** 是否参与停驻 */
  enabled: boolean
  /** 停驻周期，毫秒 */
  period: number
  /** 首次停驻相位，毫秒 */
  offset: number
  /** 单次停驻时长，毫秒 */
  duration: number
  /** 草尖横向偏移 */
  x: number
  /** 草尖高度 */
  height: number
}
