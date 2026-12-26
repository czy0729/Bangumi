/*
 * @Author: czy0729
 * @Date: 2022-11-09 05:51:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:00:00
 *
 * 资金日志条目参数
 */
import type { TinygrailBalanceModel } from '@types'

export type Props = Pick<
  TinygrailBalanceModel,
  'balance' | 'desc' | 'change' | 'amount' | 'time' | 'charaId'
>
