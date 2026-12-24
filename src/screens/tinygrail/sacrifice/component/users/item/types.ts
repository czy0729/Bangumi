/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会成员项参数
 */
import type { TinygrailBoardMember } from '@types'

export type Props = {
  /** 成员信息 */
  member: TinygrailBoardMember

  /** 成员排名 */
  index: number

  /** 董事会总持股 */
  total: number

  /** 是否按最近活跃展示 */
  recent: boolean

  /** 当前用户 hash */
  hash?: string
}
