/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战出牌与领奖
 */
import { useCallback } from 'react'
import { tinygrailStore } from '@stores'
import { DUEL_PAGE_STATUS } from '../ds'
import { buildRound, createRequestId, getPlayersResult } from '../utils'

import type { DuelLobby, DuelResponse, DuelState, DuelTurnRaw } from '../types'
import type { DuelSession } from './types'

/** 领奖预览响应 */
type DuelPreviewResponse = DuelResponse<{
  /** 奖励明细 */
  quote?: {
    /** 明细行 */
    rows?: {
      /** 角色 */
      card?: {
        /** 角色 Id */
        Id?: number
      }
    }[]
  }

  /** 预览校验码 */
  hash?: string
}>

export function useDuelBattle(session: DuelSession) {
  const {
    setStatus,
    setMessage,
    setRounds,
    setCurrentRound,
    setResult,
    setLobby,
    setBusy,
    applyPlayers,
    finishPaid,
    finishPractice,
    refs
  } = session

  /** 请求一次出牌，展示本回合后停下等待点击 */
  const nextStep = useCallback(async () => {
    if (refs.busy) return

    const current = refs.state
    if (!current || current.phase !== 'playing') return

    refs.busy = true
    setBusy(true)
    setStatus(DUEL_PAGE_STATUS.acting)
    setMessage(`第 ${refs.roundNo} 回合出牌中...`)

    try {
      const acted = (await tinygrailStore.doDuelAction({
        auto: true,
        boost: false,
        change: false,
        revision: current.revision,
        requestId: createRequestId(),
        owner: refs.owner
      })) as DuelResponse<{ state: DuelState; turn?: DuelTurnRaw }> | undefined
      if (!refs.mounted) return
      if (!acted) {
        throw new Error('网络异常，未确认本回合结果，请点击刷新状态同步')
      }
      if (acted.State !== 0) {
        throw new Error(acted.Message || '出牌失败')
      }

      const nextState = acted.Value?.state
      if (!nextState) throw new Error('出牌失败')
      const turn = acted.Value?.turn
      refs.state = nextState
      if (turn?.players) applyPlayers(turn.players)

      const roundData = buildRound(turn, refs.roundNo, refs.attempt)
      if (roundData) {
        refs.recordRounds.push(roundData)
        setRounds([...refs.recordRounds])
      }

      if (nextState.phase === 'playing') {
        refs.roundNo = nextState.game?.round || refs.roundNo + 1
        setCurrentRound(refs.roundNo)
        setStatus(DUEL_PAGE_STATUS.step)
        setMessage(`第 ${refs.roundNo} 回合已就绪`)
      } else if (nextState.phase === 'retry') {
        const nextResult = getPlayersResult(turn?.players) || 'lose'
        refs.result = nextResult
        setResult(nextResult)
        setStatus(DUEL_PAGE_STATUS.retry)
        setMessage('本局未能取胜，可原票再战')
      } else if (nextState.phase === 'pending') {
        const nextResult = getPlayersResult(turn?.players) || 'win'
        refs.result = nextResult
        setResult(nextResult)
        setStatus(DUEL_PAGE_STATUS.pending)
        setMessage('对战完成，可以领取奖励')
      } else if (nextState.phase === 'idle') {
        const nextResult = getPlayersResult(turn?.players)
        if (refs.practice) {
          await finishPractice(nextResult, nextState.phase)
        } else if (nextState.receipt && nextState.receipt.id !== current.receipt?.id) {
          // 只认本局新回执，避免把上局残留 receipt 当成本局奖励
          await finishPaid({
            resultValue: nextResult,
            statePhase: nextState.phase,
            receipt: nextState.receipt
          })
        } else {
          refs.result = nextResult
          setResult(nextResult)
          setStatus(DUEL_PAGE_STATUS.done)
          setMessage('对战已完成')
        }
      } else {
        setStatus(DUEL_PAGE_STATUS.pending)
        setMessage('对战完成，可以领取奖励')
      }
    } catch (error) {
      if (!refs.mounted) return
      setStatus(DUEL_PAGE_STATUS.error)
      setMessage((error instanceof Error && error.message) || '出牌失败')
    } finally {
      refs.busy = false
      if (refs.mounted) setBusy(false)
    }
  }, [
    applyPlayers,
    finishPaid,
    finishPractice,
    refs,
    setBusy,
    setCurrentRound,
    setMessage,
    setResult,
    setRounds,
    setStatus
  ])

  /** 全部保留并领取奖励 */
  const claimRewards = useCallback(async () => {
    if (refs.busy) return

    const current = refs.state
    if (!current) return

    refs.busy = true
    setBusy(true)
    setStatus(DUEL_PAGE_STATUS.claiming)
    setMessage('正在结算奖励...')

    try {
      const preview = (await tinygrailStore.doDuelPreview({
        keep: [],
        revision: current.revision,
        requestId: createRequestId(),
        owner: refs.owner
      })) as DuelPreviewResponse | undefined
      if (!refs.mounted) return
      if (!preview) throw new Error('网络异常，获取奖励失败')
      if (preview.State !== 0) throw new Error(preview.Message || '获取奖励失败')

      const rows = preview.Value?.quote?.rows || []
      const keep: number[] = rows
        .map(row => row?.card?.Id)
        .filter((id): id is number => typeof id === 'number')
      let hash: string = preview.Value?.hash || ''
      if (keep.length) {
        const previewAll = (await tinygrailStore.doDuelPreview({
          keep,
          revision: current.revision,
          requestId: createRequestId(),
          owner: refs.owner
        })) as DuelPreviewResponse | undefined
        if (!refs.mounted) return
        if (!previewAll) throw new Error('网络异常，获取奖励失败')
        if (previewAll.State !== 0) throw new Error(previewAll.Message || '获取奖励失败')
        hash = previewAll.Value?.hash || ''
      }

      const claimed = (await tinygrailStore.doDuelClaim({
        keep,
        quote: hash,
        revision: current.revision,
        requestId: createRequestId(),
        owner: refs.owner
      })) as DuelResponse<{ state: DuelState }> | undefined
      if (!refs.mounted) return
      if (!claimed) throw new Error('网络异常，领取奖励失败')
      if (claimed.State !== 0) throw new Error(claimed.Message || '领取奖励失败')

      const claimedState = claimed.Value?.state
      if (!claimedState) throw new Error('领取奖励失败')
      refs.state = claimedState
      setLobby(prev => ({
        ...prev,
        remaining: Math.max(0, (prev.remaining || 0) - 1),
        serverPhase: 'idle'
      }))
      tinygrailStore.fetchAssets().catch(() => {})
      await finishPaid({
        resultValue: refs.result,
        statePhase: claimedState.phase || 'idle',
        receipt: claimedState.receipt || null
      })

      tinygrailStore
        .fetchDuelLobby()
        .then((res: DuelResponse<DuelLobby> | undefined) => {
          if (!refs.mounted || refs.state !== claimedState || !res || res.State !== 0) return
          const value = res.Value
          if (!value?.state) return
          setLobby(prev => ({
            ...prev,
            remaining: value.remaining || 0,
            accepting: !!value.accepting,
            selling: !!value.selling,
            paid: !!value.paid,
            serverPhase: value.state.phase
          }))
        })
        .catch(() => {})
    } catch (error) {
      if (!refs.mounted) return
      setStatus(DUEL_PAGE_STATUS.error)
      setMessage((error instanceof Error && error.message) || '领取奖励失败')
    } finally {
      refs.busy = false
      if (refs.mounted) setBusy(false)
    }
  }, [finishPaid, refs, setBusy, setLobby, setMessage, setStatus])

  return {
    /** 出牌一次 */
    nextStep,
    /** 领奖 */
    claimRewards
  }
}
