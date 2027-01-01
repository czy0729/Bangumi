/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 实时对战与逐回合回放
 */
import { useEffect, useMemo, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { feedback } from '@utils'
import { isAnimationDisabled } from '@utils/animation'
import { useActive, useStableFn } from '@utils/hooks'
import { USE_NATIVE_DRIVER } from '@constants'
import { ACTION_LABELS } from './ds'
import { getTiming } from './timing'

import type { BattleProps, DuelRoundData } from '../../types'

export function useBattle({ duel, record, onClose }: BattleProps) {
  const [position, setPosition] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [initial, setInitial] = useState(() => [duel.hero.hp, duel.enemy.hp])
  const source = record || duel
  const { rounds } = source
  const index = record ? position : rounds.length - 1
  const last = rounds[index]
  // 原票再战保留前局记录，新局出牌前不显示上一局的结算。
  const freshAttempt =
    !record && duel.currentRound === 1 && (duel.status === 'step' || duel.status === 'acting')
  const round = freshAttempt ? undefined : last
  const previous = rounds[index - 1]
  const count = round ? index : rounds.length
  const finished = record ? index >= rounds.length - 1 : duel.status === 'done'
  const reveal = useReveal(round, !!record)
  const disabled = reveal.revealing || (!record && duel.busy)
  const action = record
    ? finished
      ? '退出回放'
      : '下一回合'
    : duel.status === 'step'
    ? round
      ? `下一回合 · 第 ${duel.currentRound} 回合`
      : `开始第 ${duel.currentRound} 回合`
    : ACTION_LABELS[duel.status] || ''

  const move = useStableFn((offset: number) => {
    setExpanded(false)
    setPosition(value => Math.max(0, Math.min(rounds.length - 1, value + offset)))
  })
  const handleAction = useStableFn(() => {
    if (disabled) return
    setExpanded(false)
    if (record) {
      if (finished) onClose()
      else move(1)
      return
    }
    switch (duel.status) {
      case 'step':
        setInitial([duel.hero.hp, duel.enemy.hp])
        return duel.nextStep()
      case 'retry':
        return duel.retryStart()
      case 'pending':
        return duel.claimRewards()
      case 'done':
        return duel.restart()
      case 'error':
        return duel.reloadKeepRounds()
    }
  })

  function readHp(side: number) {
    const fighter = side ? source.enemy : source.hero
    const player = round?.players[side]
    const max = player?.max || fighter.max
    const after = record ? player?.hp ?? fighter.hp : fighter.hp
    const before = !record
      ? initial[side]
      : previous && previous.attempt === round?.attempt
      ? previous.players[side]?.hp ?? max
      : max
    return { before, after, max }
  }

  const hero = readHp(0)
  const enemy = readHp(1)
  const beforeGap = hero.before - enemy.before
  const afterGap = hero.after - enemy.after
  const gap = round && hero.max && enemy.max ? (reveal.landed ? afterGap : beforeGap) : 0
  const reversed = reveal.revealing && reveal.landed && beforeGap * gap < 0

  function getHp(side: number) {
    const { before, after, max } = side ? enemy : hero
    return {
      hp: reveal.landed ? after : before,
      max,
      lead: side ? -gap : gap,
      reversed,
      delta: after - before,
      progress: reveal.progress,
      impact: reveal.impact
    }
  }

  return {
    source,
    round,
    count,
    finished,
    ...reveal,
    disabled,
    action,
    expanded,
    setExpanded,
    move,
    handleAction,
    getHp,
    index
  }
}

/** 单回合揭晓动画 */
function useReveal(round: DuelRoundData | undefined, replay: boolean) {
  const active = useActive()
  // 实时重进时已有的回合是同步记录，不是新出牌。
  const [settled, setSettled] = useState(replay ? undefined : round)
  const [hit, setHit] = useState<Animated.Value>()
  const clock = useMemo(() => new Animated.Value(round ? 0 : 1), [round])
  const { lanes, impact, end } = getTiming(round)
  const pending = !!round && round !== settled
  const revealing = pending && active && lanes > 0 && !isAnimationDisabled()

  useEffect(() => {
    if (!pending) return
    if (!revealing) {
      setSettled(round)
      return
    }
    clock.setValue(0)
    const play = (toValue: number, duration: number) =>
      Animated.timing(clock, {
        toValue,
        duration,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: USE_NATIVE_DRIVER
      })
    const deal = play(impact, impact)
    const settle = play(end, end - impact)
    let current = true
    deal.start(({ finished }) => {
      if (!current) return
      if (!finished) {
        setSettled(round)
        return
      }
      setHit(clock)
      if (round.players.some(player => player.damage > 0)) feedback(true)
      settle.start(() => {
        if (current) setSettled(round)
      })
    })
    return () => {
      current = false
      deal.stop()
      settle.stop()
    }
  }, [clock, end, impact, pending, revealing, round])

  return {
    progress: revealing ? clock : undefined,
    revealing,
    landed: !revealing || hit === clock,
    impact
  }
}
