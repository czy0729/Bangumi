/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战会话状态与对局收尾
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { tinygrailStore, userStore } from '@stores'
import { date, getTimestamp } from '@utils'
import { collect, update } from '@utils/kv'
import { DUEL_PAGE_STATUS } from '../ds'
import {
  buildDuelLotteryRankDetail,
  createEmptyFighter,
  getReceiptBonus,
  heroToFighter,
  loadDuelHistory,
  mergeFighter,
  saveDuelHero,
  saveDuelRecord
} from '../utils'

import type {
  Bonus,
  DuelFighter,
  DuelHero,
  DuelLobbyInfo,
  DuelPageStatus,
  DuelPlayerRaw,
  DuelReceipt,
  DuelRecord,
  DuelResult,
  DuelRoundData
} from '../types'
import type { DuelRefs, FinishDuelPaidParams, PersistDuelRecordParams } from './types'

/** 初始大厅状态 */
const INIT_LOBBY: DuelLobbyInfo = {
  remaining: 0,
  accepting: false,
  selling: false,
  paid: false,
  playerName: '',
  serverPhase: ''
}

export function useDuelSession() {
  const [status, setStatus] = useState<DuelPageStatus>(DUEL_PAGE_STATUS.loading)
  const [message, setMessage] = useState('正在读取圣殿对战状态...')
  const [practice, setPractice] = useState(false)
  const [currentRound, setCurrentRound] = useState(1)
  const [hero, setHero] = useState<DuelFighter>(createEmptyFighter)
  const [enemy, setEnemy] = useState<DuelFighter>(createEmptyFighter)
  const [rounds, setRounds] = useState<DuelRoundData[]>([])
  const [result, setResult] = useState<DuelResult>('')
  const [bonus, setBonus] = useState<Bonus>([])
  const [fee, setFee] = useState(0)
  const [held, setHeld] = useState(0)
  const [net, setNet] = useState(0)
  const [history, setHistory] = useState<DuelRecord[]>([])
  const [lobby, setLobby] = useState<DuelLobbyInfo>(INIT_LOBBY)
  const [busy, setBusy] = useState(false)
  const [heroes, setHeroes] = useState<DuelHero[]>([])
  const [heroTotal, setHeroTotal] = useState(0)

  const refs = useRef<DuelRefs>({
    busy: false,
    owner: 0,
    heroData: null as DuelHero | null,
    state: null,
    practice: false,
    attempt: 1,
    roundNo: 1,
    recordRounds: [] as DuelRoundData[],
    result: '' as DuelResult,
    hero: createEmptyFighter(),
    enemy: createEmptyFighter(),
    startedAt: 0,
    mounted: true
  }).current

  const selectHero = useCallback(
    (item: DuelHero) => {
      void saveDuelHero(refs.owner, item.Id)
      refs.heroData = item
      const nextHero = heroToFighter(item, {
        Id: item.Player?.Id || refs.owner,
        Nickname: item.Player?.Nickname || refs.hero.playerName || '',
        Avatar: item.Player?.Avatar || refs.hero.avatar || ''
      })
      refs.hero = nextHero
      setHero(nextHero)
    },
    [refs]
  )

  const applyPlayers = useCallback(
    (players?: DuelPlayerRaw[]) => {
      if (!Array.isArray(players) || players.length < 2) return

      const nextHero = mergeFighter(refs.hero, players[0])
      const nextEnemy = mergeFighter(refs.enemy, players[1])
      refs.hero = nextHero
      refs.enemy = nextEnemy
      setHero(nextHero)
      setEnemy(nextEnemy)
    },
    [refs]
  )

  const resetSession = useCallback(() => {
    refs.practice = false
    refs.attempt = 1
    refs.roundNo = 1
    refs.recordRounds = []
    refs.result = ''
    refs.startedAt = 0
    refs.enemy = createEmptyFighter()
    setPractice(false)
    setCurrentRound(1)
    setEnemy(refs.enemy)
    setRounds([])
    setResult('')
    setBonus([])
    setFee(0)
    setHeld(0)
    setNet(0)
  }, [refs])

  const persistRecord = useCallback(
    async (params: PersistDuelRecordParams) => {
      const now = Date.now()
      const record: DuelRecord = {
        id: `${refs.startedAt || now}-${Math.random().toString(16).slice(2, 8)}`,
        time: refs.startedAt || now,
        practice: params.practiceMode,
        result: params.resultValue,
        phase: params.statePhase,
        hero: refs.hero,
        enemy: refs.enemy,
        rounds: [...refs.recordRounds],
        bonus: params.bonus,
        fee: params.fee,
        held: params.held,
        net: params.net
      }
      try {
        const next = await saveDuelRecord(record)
        if (refs.mounted) setHistory(next)
      } catch {}
    },
    [refs]
  )

  const finishPractice = useCallback(
    async (resultValue: DuelResult, statePhase: string) => {
      refs.result = resultValue
      setResult(resultValue)
      setStatus(DUEL_PAGE_STATUS.done)
      setMessage('练习结束 · 无奖励')
      setLobby(prev => ({ ...prev, serverPhase: 'idle' }))
      await persistRecord({
        practiceMode: true,
        resultValue,
        statePhase,
        bonus: [],
        fee: 0,
        held: 0,
        net: 0
      })
    },
    [persistRecord, refs]
  )

  const uploadLotteryRank = useCallback(async (receipt: DuelReceipt | null) => {
    if (!tinygrailStore.cookie) return false

    const detail = buildDuelLotteryRankDetail(receipt, userStore.userInfo)
    if (!detail) return false

    const now = getTimestamp()
    const userId = `tinygrail_lottery_${date('ymd', now)}`
    const detailId = `${userId}_${detail.user.username}_${receipt?.id || date('His', now)}`
    await update(detailId, detail)
    await collect(userId, detailId, true)
    return true
  }, [])

  const finishPaid = useCallback(
    async (params: FinishDuelPaidParams) => {
      const finalBonus = getReceiptBonus(params.receipt)
      const finalFee = params.receipt?.fee || 0
      const finalHeld = params.receipt?.held || 0
      const finalNet = params.receipt?.net || 0
      setBonus(finalBonus)
      setFee(finalFee)
      setHeld(finalHeld)
      setNet(finalNet)
      refs.result = params.resultValue
      setResult(params.resultValue)
      setStatus(DUEL_PAGE_STATUS.done)
      setMessage('奖励已全部保留')
      setLobby(prev => ({ ...prev, serverPhase: 'idle' }))
      uploadLotteryRank(params.receipt).catch(() => {})
      await persistRecord({
        practiceMode: false,
        resultValue: params.resultValue,
        statePhase: params.statePhase,
        bonus: finalBonus,
        fee: finalFee,
        held: finalHeld,
        net: finalNet
      })
    },
    [persistRecord, refs, uploadLotteryRank]
  )

  useEffect(() => {
    refs.mounted = true
    let alive = true
    loadDuelHistory()
      .then(list => {
        if (alive) setHistory(list)
      })
      .catch(() => {})
    return () => {
      alive = false
      refs.mounted = false
    }
  }, [refs])

  return {
    /** 当前页面阶段 */
    status,
    /** 更新页面阶段 */
    setStatus,
    /** 当前提示文案 */
    message,
    /** 更新提示文案 */
    setMessage,
    /** 是否免费练习 */
    practice,
    /** 更新是否免费练习 */
    setPractice,
    /** 当前回合数 */
    currentRound,
    /** 更新当前回合数 */
    setCurrentRound,
    /** 我方选手 */
    hero,
    /** 更新我方选手 */
    setHero,
    /** 对手选手 */
    enemy,
    /** 更新对手选手 */
    setEnemy,
    /** 已进行的回合记录 */
    rounds,
    /** 更新回合记录 */
    setRounds,
    /** 对局结果 */
    result,
    /** 更新对局结果 */
    setResult,
    /** 领奖奖励列表 */
    bonus,
    /** 更新奖励列表 */
    setBonus,
    /** 消耗费用 */
    fee,
    /** 更新消耗费用 */
    setFee,
    /** 持有股份 */
    held,
    /** 更新持有股份 */
    setHeld,
    /** 净变化 */
    net,
    /** 更新净变化 */
    setNet,
    /** 本地历史记录 */
    history,
    /** 大厅状态 */
    lobby,
    /** 更新大厅状态 */
    setLobby,
    /** 是否请求中 */
    busy,
    /** 更新是否请求中 */
    setBusy,
    /** 可选出战圣殿 */
    heroes,
    /** 更新可选出战圣殿 */
    setHeroes,
    /** 可选圣殿总数 */
    heroTotal,
    /** 更新可选圣殿总数 */
    setHeroTotal,
    /** 会话可变引用 */
    refs,
    /** 选择出战圣殿 */
    selectHero,
    /** 应用回合玩家血量 */
    applyPlayers,
    /** 重置本次对局 */
    resetSession,
    /** 本地保存对局记录 */
    persistRecord,
    /** 免费练习收尾 */
    finishPractice,
    /** 上传刮刮乐日榜 */
    uploadLotteryRank,
    /** 领奖收尾 */
    finishPaid
  }
}
