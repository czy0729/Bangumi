/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 全服排行与账号战绩筛选
 */
import { useEffect, useMemo, useState } from 'react'
import { tinygrailStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import {
  DUEL_RANKING_DAYS,
  DUEL_RANKING_MODES,
  filterDuelRecordsByDays,
  getDuelHeroStandings
} from '../../utils'
import { DAYS, MODES } from './ds'

import type { ArchiveTab, DuelOnlineRecord, DuelRankingResult, DuelResponse } from '../../types'

export function useArchive(initialTab: ArchiveTab) {
  const [tab, setTab] = useState(initialTab)
  const [period, setPeriod] = useState(0)
  const [operation, setOperation] = useState(0)
  const [page, setPage] = useState(0)
  const [ranking, setRanking] = useState<DuelRankingResult>({ rows: [], more: false })
  const [history, setHistory] = useState<DuelOnlineRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const days = DUEL_RANKING_DAYS[period]
  const mode = DUEL_RANKING_MODES[operation]
  const online = tab === 'temple' || tab === 'player'
  const players = tab === 'player'
  const queryDays = online ? days : 0
  const queryMode = online ? mode : ''

  useEffect(() => {
    let current = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        if (online) {
          const res = (await tinygrailStore.fetchDuelRanking({
            days: queryDays,
            players,
            page,
            mode: queryMode
          })) as DuelResponse<DuelRankingResult> | undefined
          if (!current) return
          if (res?.State !== 0) throw new Error(res?.Message || '读取排行榜失败')
          const value = res.Value
          setRanking({ rows: Array.isArray(value?.rows) ? value.rows : [], more: !!value?.more })
        } else {
          const res = (await tinygrailStore.fetchDuelHistory()) as
            | DuelResponse<DuelOnlineRecord[] | { matches?: DuelOnlineRecord[] }>
            | undefined
          if (!current) return
          if (res?.State !== 0) throw new Error(res?.Message || '读取对局记录失败')
          const value = res.Value
          const list = Array.isArray(value) ? value : value?.matches
          setHistory(Array.isArray(list) ? list : [])
        }
      } catch (e: unknown) {
        if (current) setError(e instanceof Error ? e.message : '读取失败，请重试')
      } finally {
        if (current) setLoading(false)
      }
    }
    load()
    return () => {
      current = false
    }
  }, [online, page, players, queryDays, queryMode, reload])

  const records = useMemo(
    () => filterDuelRecordsByDays(history, days).filter(item => !mode || item.mode === mode),
    [days, history, mode]
  )
  const rows = useMemo(
    () => (online ? ranking.rows : tab === 'hero' ? getDuelHeroStandings(records) : []),
    [online, ranking.rows, records, tab]
  )
  const selectTab = useStableFn((value: ArchiveTab) => {
    if (value === tab) return
    setPage(0)
    setTab(value)
  })
  const selectDays = useStableFn((_label: string, index: number) => {
    if (period === index || !DAYS[index]) return
    setPage(0)
    setPeriod(index)
  })
  const selectMode = useStableFn((_label: string, index: number) => {
    if (operation === index || !MODES[index]) return
    setPage(0)
    setOperation(index)
  })
  const retry = useStableFn(() => setReload(value => value + 1))
  return {
    /** 当前标签 */
    tab,
    /** 是否为全服排行标签 */
    online,
    /** 当前天数下标 */
    period,
    /** 当前操作模式下标 */
    operation,
    /** 当前页码 */
    page,
    /** 是否还有下一页 */
    more: ranking.more,
    /** 账号对局记录（已按条件筛选） */
    records,
    /** 排行行 */
    rows,
    /** 是否加载中 */
    loading,
    /** 加载失败信息 */
    error,
    /** 切换标签 */
    selectTab,
    /** 选择天数筛选 */
    selectDays,
    /** 选择操作模式筛选 */
    selectMode,
    /** 设置页码 */
    setPage,
    /** 重试加载 */
    retry
  }
}
