/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:48:00
 *
 * 战绩与胜率榜组件参数
 */
import type { ArchiveTab, DuelOnlineRecord, DuelRankingHero, DuelRankingRow } from '../../types'

export type Props = {
  /** 初始标签 */
  initialTab: ArchiveTab

  /** 当前玩家 Id，用于高亮自己的排行行 */
  playerId?: number
}

export type HeroMetaProps = {
  /** 主将数据 */
  hero: DuelRankingHero

  /** 对阵列居中 */
  centered?: boolean
}

export type RankRowProps = {
  /** 排行行 */
  entry: DuelRankingRow

  /** 名次（从 1 开始） */
  rank: number

  /** 当前玩家 Id */
  playerId?: number
}

export type RecordRowProps = {
  /** 账号对局记录 */
  item: DuelOnlineRecord
}

export type SummaryProps = {
  /** 参与统计的对局记录 */
  records: DuelOnlineRecord[]
}
