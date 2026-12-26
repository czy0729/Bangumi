/*
 * @Author: czy0729
 * @Date: 2026-07-24 22:56:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:20:00
 */
export type Props = {
  /** 消耗股份数量 */
  amount?: number

  /** 活股与固资兑换比例文案 */
  ratioText?: string

  /** 比例是否低于 1:1 性价比 */
  ratioWarning?: boolean

  /** 可用活股上限 */
  maxAmount?: number

  /** 是否降塔 */
  isDownSacrifices?: boolean

  onChangeAmount?: (value: number) => void
}
