/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 近期回放参数
 */
import type { Duel, DuelRecord } from '../../types'

export type Props = Pick<Duel, 'history'> & {
  /** 打开指定回放 */
  onOpen: (record: DuelRecord) => void
}
