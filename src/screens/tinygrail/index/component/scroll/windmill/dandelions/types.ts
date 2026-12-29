/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 蒲公英参数
 */
import type { GrainProps } from '../../wheat/types'
import type { FLOWERS } from './utils'

export type FlowerProps = Omit<GrainProps, 'index'> & {
  /** 卡边植株 */
  flower: (typeof FLOWERS)[number]
}

export type SeedProps = FlowerProps & Pick<GrainProps, 'index'>
