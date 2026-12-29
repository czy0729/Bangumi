/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿参数
 */
import type { Props as SceneProps } from '../soft-dust/types'
import type { BankProps } from '../wheat/types'
import type { useWindPull } from '../wheat/hooks'
import type { DURATION } from './ds'
import type { usePrayer } from './hooks'

/** 月下祈愿参数 */
export type Props = SceneProps &
  Pick<ReturnType<typeof useWindPull>, 'release'> & {
    /** 正值散步，负值探头 */
    visit: SceneProps['clock']
  }

/** 黑猫参数 */
export type CatProps = Pick<Props, 'visit'> & Pick<BankProps, 'target' | 'wind'>

/** 少女参数 */
export type GirlProps = Pick<ReturnType<typeof usePrayer>, 'head' | 'lock' | 'star'>

/** 夜间事件 */
export type NightEvent = {
  /** 事件类型 */
  kind: keyof typeof DURATION
  /** 开始时间 */
  start: number
  /** 持续时间 */
  duration: number
  /** 方向 */
  direction: number
  /** 黑猫出场时刻 */
  catAt: number
}
