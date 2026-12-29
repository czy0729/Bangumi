/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 樱花铁道参数
 */
import type { Props as SceneProps } from '../snowfall/types'
import type { useWindPull } from '../wheat/hooks'
import type { usePetals } from './hooks'
import type { bloom } from './utils'

/** 樱花铁道参数 */
export type Props = SceneProps &
  Pick<ReturnType<typeof useWindPull>, 'release'> & {
    /** 电车驶入时刻 */
    departure: SceneProps['clock']
  }

/** 电车参数 */
export type TrainProps = Props & {
  /** 静态展示 */
  still: boolean
}

/** 站台参数 */
export type PlatformProps = Pick<TrainProps, 'clock' | 'departure' | 'still'>

/** 落花参数 */
export type PetalProps = Pick<Props, 'clock' | 'target'> &
  Pick<ReturnType<typeof usePetals>, 'plan' | 'width'> & {
    /** 花瓣序号 */
    index: number
  }

/** 尾风落花参数 */
export type WakeProps = Omit<PetalProps, 'plan'> & Pick<Props, 'departure'>

/** 落花计划 */
export type Bloom = ReturnType<typeof bloom>

/** 单瓣花瓣 */
export type Petal = Bloom['petals'][number]
