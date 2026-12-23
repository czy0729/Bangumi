/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战大厅读取与开局
 */
import { useCallback, useEffect } from 'react'
import { tinygrailStore } from '@stores'
import { sleep } from '@utils'
import { DUEL_PAGE_STATUS } from '../ds'
import {
  createEmptyFighter,
  createRequestId,
  getPlayersResult,
  heroToFighter,
  loadDuelHero
} from '../utils'

import type { DuelHero, DuelLobby, DuelResponse, DuelState } from '../types'
import type { DuelSession, LoadDuelLobbyOptions } from './types'

export function useDuelLobby(session: DuelSession) {
  const {
    setStatus,
    setMessage,
    setHeroes,
    setHeroTotal,
    setHero,
    setLobby,
    setPractice,
    setCurrentRound,
    setRounds,
    setResult,
    setBusy,
    lobby,
    applyPlayers,
    resetSession,
    finishPaid,
    finishPractice,
    refs
  } = session

  /** 开局请求超时/断网后，服务端可能已创建对局；轮询大厅确认结果 */
  const waitForServerStart = useCallback(
    async (previousRevision: number) => {
      const MAX_TRIES = 20
      for (let i = 0; i < MAX_TRIES; i++) {
        await sleep(i === 0 ? 800 : 1500)
        if (!refs.mounted) return null

        const res = (await tinygrailStore.fetchDuelLobby()) as DuelResponse<DuelLobby> | undefined
        if (!res || res.State !== 0) continue

        const value = res.Value
        const state = value?.state
        if (!state || state.phase === 'idle') continue
        if (state.phase === 'retry' && state.revision <= previousRevision) continue
        return { state, value }
      }
      return null
    },
    [refs]
  )

  /** 读取大厅并按服务端状态恢复；中途报错刷新时保留本次已展示的回合 */
  const loadLobby = useCallback(
    async (options?: LoadDuelLobbyOptions) => {
      if (refs.busy) return

      refs.busy = true
      setBusy(true)
      setStatus(DUEL_PAGE_STATUS.loading)
      setMessage('正在读取圣殿对战状态...')
      if (!options?.keepRounds) resetSession()

      try {
        if (!tinygrailStore.cookie) throw new Error('请先授权小圣杯')

        const res = (await tinygrailStore.fetchDuelLobby()) as DuelResponse<DuelLobby> | undefined
        if (!refs.mounted) return
        if (!res || res.State !== 0) {
          throw new Error(res?.Message || '读取圣殿对战状态失败')
        }

        const value = res.Value
        if (!value) throw new Error('读取圣殿对战状态失败')
        const { Player, Heroes, state } = value
        if (!Player || !state) throw new Error('读取圣殿对战状态失败')
        refs.owner = Player.Id || 0
        refs.state = state

        const heroList = Array.isArray(Heroes) ? Heroes : []
        const serverHeroId = state.phase === 'idle' ? undefined : state.game?.players?.[0]?.hero?.Id
        const selectedHero = await loadDuelHero(Player.Id, heroList, serverHeroId)
        if (!refs.mounted) return
        setHeroes(heroList.slice(0, 50))
        setHeroTotal(heroList.length)
        refs.heroData = selectedHero

        const nextHero = selectedHero ? heroToFighter(selectedHero, Player) : createEmptyFighter()
        if (!options?.keepRounds || !refs.recordRounds.length) {
          refs.hero = nextHero
          setHero(nextHero)
        }

        setLobby({
          remaining: value.remaining || 0,
          accepting: !!value.accepting,
          selling: !!value.selling,
          paid: !!value.paid,
          playerName: Player.Nickname || '',
          serverPhase: state.phase
        })

        if (state.phase === 'playing' && state.game?.players) {
          const serverHero = state.game.players[0]?.hero
          if (serverHero?.Id) refs.heroData = serverHero as DuelHero
          const isPracticeState = (state.units || 0) === 0 && !state.ticket
          refs.practice = isPracticeState
          setPractice(isPracticeState)
          if (!options?.keepRounds) {
            refs.recordRounds = []
            setRounds([])
            refs.result = ''
            setResult('')
            refs.startedAt = Date.now()
            refs.attempt = (state.attempts || 0) + 1
            refs.enemy = createEmptyFighter()
          }
          refs.roundNo = state.game.round || 1
          applyPlayers(state.game.players)
          setCurrentRound(refs.roundNo)
          setStatus(DUEL_PAGE_STATUS.step)
          setMessage(`第 ${refs.roundNo} 回合已就绪`)
          return
        }

        if (state.phase === 'retry') {
          const isPracticeState = (state.units || 0) === 0 && !state.ticket
          refs.practice = isPracticeState
          setPractice(isPracticeState)
          if (!options?.keepRounds) {
            refs.recordRounds = []
            setRounds([])
            refs.result = 'lose'
            setResult('lose')
            refs.startedAt = Date.now()
          }
          setStatus(DUEL_PAGE_STATUS.retry)
          setMessage('上一局未能取胜，可原票再战')
          return
        }

        if (state.phase === 'pending') {
          refs.practice = false
          setPractice(false)
          if (!options?.keepRounds) {
            const pendingResult = getPlayersResult(state.game?.players) || 'win'
            refs.recordRounds = []
            setRounds([])
            refs.result = pendingResult
            setResult(pendingResult)
            refs.startedAt = Date.now()
          }
          setStatus(DUEL_PAGE_STATUS.pending)
          setMessage('对战已完成，可以领取奖励')
          return
        }

        // idle：刷新时若服务端已完成而本地还有回合，直接用回执收尾
        if (options?.keepRounds && refs.recordRounds.length) {
          const lastRound = refs.recordRounds[refs.recordRounds.length - 1]
          const lastResult = getPlayersResult(lastRound.players) || refs.result
          if (!refs.practice && state.receipt) {
            await finishPaid({
              resultValue: lastResult,
              statePhase: state.phase,
              receipt: state.receipt
            })
            return
          }
          if (refs.practice) {
            await finishPractice(lastResult, state.phase)
            return
          }
        }

        resetSession()
        setStatus(DUEL_PAGE_STATUS.choose)
        setMessage('选择一种玩法开始对战')
      } catch (error) {
        if (!refs.mounted) return
        setStatus(DUEL_PAGE_STATUS.error)
        setMessage((error instanceof Error && error.message) || '读取圣殿对战状态失败')
      } finally {
        refs.busy = false
        if (refs.mounted) setBusy(false)
      }
    },
    [
      applyPlayers,
      finishPaid,
      finishPractice,
      refs,
      resetSession,
      setBusy,
      setCurrentRound,
      setHero,
      setHeroes,
      setHeroTotal,
      setLobby,
      setMessage,
      setPractice,
      setResult,
      setRounds,
      setStatus
    ]
  )

  /** 选择玩法后只开局，不自动出牌 */
  const startMode = useCallback(
    async (isPractice: boolean) => {
      if (refs.busy) return

      const serverPhase = refs.state?.phase || 'idle'
      if (serverPhase !== 'idle') {
        await loadLobby({ keepRounds: true })
        return
      }
      if (!refs.heroData?.Id) {
        setStatus(DUEL_PAGE_STATUS.error)
        setMessage('请先选择出战圣殿')
        return
      }

      if (!lobby.accepting) {
        setStatus(DUEL_PAGE_STATUS.error)
        setMessage('当前圣殿暂不接受对战')
        return
      }
      if (!isPractice) {
        if (!lobby.paid || !lobby.selling) {
          setStatus(DUEL_PAGE_STATUS.error)
          setMessage('当前暂时无法购买刮刮乐')
          return
        }
        if (lobby.remaining <= 0) {
          setStatus(DUEL_PAGE_STATUS.error)
          setMessage('今日刮刮乐次数已用完')
          return
        }
      }

      refs.busy = true
      setBusy(true)
      setStatus(DUEL_PAGE_STATUS.starting)
      setMessage(isPractice ? '正在准备免费练习...' : '正在准备刮刮乐...')

      resetSession()
      refs.practice = isPractice
      setPractice(isPractice)
      refs.startedAt = Date.now()

      try {
        const state = refs.state
        const previousRevision = state?.revision || 0
        const res = (await tinygrailStore.doDuelStart({
          hero: refs.heroData?.Id || 0,
          auto: true,
          units: isPractice ? 0 : 1,
          revision: previousRevision,
          requestId: createRequestId(),
          owner: refs.owner
        })) as DuelResponse<{ state: DuelState }> | undefined
        if (!refs.mounted) return

        let nextState: DuelState
        if (!res) {
          setMessage('网络波动，正在确认开局结果...')
          const recovered = await waitForServerStart(previousRevision)
          if (!refs.mounted) return
          if (!recovered) throw new Error('开局超时，请点击刷新状态后重试')
          nextState = recovered.state
          setLobby(prev => ({
            ...prev,
            remaining: recovered.value.remaining ?? prev.remaining,
            accepting: !!recovered.value.accepting,
            selling: !!recovered.value.selling,
            paid: !!recovered.value.paid,
            serverPhase: nextState.phase
          }))
        } else if (res.State !== 0) {
          throw new Error(res.Message || '开始对战失败')
        } else {
          nextState = res.Value?.state
          if (!nextState) throw new Error('开始对战失败')
          setLobby(prev => ({ ...prev, serverPhase: nextState.phase }))
        }

        refs.state = nextState
        if (nextState.game?.players) applyPlayers(nextState.game.players)
        refs.roundNo = nextState.game?.round || 1
        setCurrentRound(refs.roundNo)

        if (nextState.phase === 'pending') {
          const pendingResult = getPlayersResult(nextState.game?.players) || 'win'
          refs.result = pendingResult
          setResult(pendingResult)
          setStatus(DUEL_PAGE_STATUS.pending)
          setMessage('对战已完成，可以领取奖励')
        } else if (nextState.phase === 'retry') {
          setStatus(DUEL_PAGE_STATUS.retry)
          setMessage('本局未能取胜，可原票再战')
        } else {
          setStatus(DUEL_PAGE_STATUS.step)
          setMessage(`第 ${refs.roundNo} 回合已就绪`)
        }
      } catch (error) {
        if (!refs.mounted) return
        setStatus(DUEL_PAGE_STATUS.error)
        setMessage((error instanceof Error && error.message) || '开始对战失败')
      } finally {
        refs.busy = false
        if (refs.mounted) setBusy(false)
      }
    },
    [
      applyPlayers,
      loadLobby,
      lobby,
      refs,
      resetSession,
      setBusy,
      setCurrentRound,
      setLobby,
      setMessage,
      setPractice,
      setResult,
      setStatus,
      waitForServerStart
    ]
  )

  /** 原票再战开局 */
  const retryStart = useCallback(async () => {
    if (refs.busy) return

    const current = refs.state
    if (!current || current.phase !== 'retry') return

    refs.busy = true
    setBusy(true)
    setStatus(DUEL_PAGE_STATUS.starting)
    setMessage('原票再战，正在准备对局...')

    const isPracticeNow = refs.practice || ((current.units || 0) === 0 && !current.ticket)
    try {
      const res = (await tinygrailStore.doDuelStart({
        hero: refs.heroData?.Id || 0,
        auto: true,
        units: isPracticeNow ? 0 : current.units || 1,
        revision: current.revision,
        requestId: createRequestId(),
        owner: refs.owner
      })) as DuelResponse<{ state: DuelState }> | undefined
      if (!refs.mounted) return

      let nextState: DuelState
      if (!res) {
        setMessage('网络波动，正在确认原票再战结果...')
        const recovered = await waitForServerStart(current.revision)
        if (!refs.mounted) return
        if (!recovered) throw new Error('原票再战超时，请点击刷新状态后重试')
        nextState = recovered.state
      } else if (res.State !== 0) {
        throw new Error(res.Message || '原票再战失败')
      } else {
        nextState = res.Value?.state
        if (!nextState) throw new Error('原票再战失败')
      }

      refs.state = nextState
      refs.attempt += 1
      refs.roundNo = nextState.game?.round || 1
      setCurrentRound(refs.roundNo)
      refs.result = ''
      setResult('')
      if (nextState.game?.players) applyPlayers(nextState.game.players)
      if (nextState.phase === 'pending') {
        const pendingResult = getPlayersResult(nextState.game?.players) || 'win'
        refs.result = pendingResult
        setResult(pendingResult)
        setStatus(DUEL_PAGE_STATUS.pending)
        setMessage('对战已完成，可以领取奖励')
      } else if (nextState.phase === 'retry') {
        setStatus(DUEL_PAGE_STATUS.retry)
        setMessage('本局未能取胜，可原票再战')
      } else {
        setStatus(DUEL_PAGE_STATUS.step)
        setMessage(`第 ${refs.roundNo} 回合已就绪`)
      }
      setLobby(prev => ({ ...prev, serverPhase: nextState.phase }))
    } catch (error) {
      if (!refs.mounted) return
      setStatus(DUEL_PAGE_STATUS.error)
      setMessage((error instanceof Error && error.message) || '原票再战失败')
    } finally {
      refs.busy = false
      if (refs.mounted) setBusy(false)
    }
  }, [
    applyPlayers,
    refs,
    setBusy,
    setCurrentRound,
    setLobby,
    setMessage,
    setResult,
    setStatus,
    waitForServerStart
  ])

  const reloadKeepRounds = useCallback(() => loadLobby({ keepRounds: true }), [loadLobby])
  const restart = useCallback(() => loadLobby({ keepRounds: false }), [loadLobby])

  useEffect(() => {
    loadLobby()
  }, [loadLobby])

  return {
    /** 读取大厅并按服务端状态恢复 */
    loadLobby,
    /** 选择玩法开局 */
    startMode,
    /** 原票再战 */
    retryStart,
    /** 保留回合刷新 */
    reloadKeepRounds,
    /** 重置刷新 */
    restart
  }
}
