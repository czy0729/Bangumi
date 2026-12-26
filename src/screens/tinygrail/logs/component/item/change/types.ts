/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:50:00
 *
 * 资金日志变动金额参数
 */
export type Props = {
  /** 描述 */
  desc: string

  /** 变动金额 */
  change: number

  /** 股份变动 (接口 Amount) */
  amount?: number
}
