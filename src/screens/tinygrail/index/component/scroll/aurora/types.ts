/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 极夜流光参数
 */
import type { BankProps } from '../wheat/types'
import type { useAurora } from './hooks'
import type { POWDER_LAYERS } from './utils'

export type Props = BankProps & {
  /** 静态夜景 */
  still: boolean
}

export type CornerProps = Pick<Props, 'clock' | 'wind'> & {
  /** 菜单行号 */
  row: number
}

export type CurtainProps = Pick<ReturnType<typeof useAurora>, 'sky'> & {
  /** 远层光幕 */
  far: boolean
}

export type PowderLayer = (typeof POWDER_LAYERS)[number]

export type PowderProps = Pick<Props, 'wind' | 'still'> &
  Pick<ReturnType<typeof useAurora>, 'seconds' | 'start'> & {
    /** 吹雪分组 */
    layer: PowderLayer
  }
