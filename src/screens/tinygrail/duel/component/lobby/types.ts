/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战大厅参数
 */
import type { ArchiveTab, Duel, DuelRecord } from '../../types'

export type Props = {
  /** 对战数据源 */
  duel: Duel

  /** 打开出战圣殿选择弹窗 */
  onPick: () => void

  /** 打开指定回放 */
  onOpen: (record: DuelRecord) => void

  /** 打开对局档案 */
  onArchive: (tab: ArchiveTab) => void
}
