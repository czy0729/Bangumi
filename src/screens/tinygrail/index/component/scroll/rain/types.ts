/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 雨夜霓虹参数
 */
import type { BankProps } from '../wheat/types'

export type Props = BankProps

export type SplashProps = Pick<Props, 'clock'> & {
  /** 落点序号 */
  index: number
  /** 卡边横坐标 */
  x: `${number}%`
}
