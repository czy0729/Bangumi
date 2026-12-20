/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 实时对战与逐回合回放
 */
import { useEffect, useMemo, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { feedback } from '@utils'
import { useActive, useStableFn } from '@utils/hooks'

import type { DuelPageStatus, BattleProps, DuelRoundData } from '../../types'

/** 各阶段主按钮文案 */
const ACTION_LABELS: Partial<Record<DuelPageStatus, string>> = {
  loading: '正在加载',
  choose: '选择玩法',
  starting: '正在匹配',
  acting: '正在出牌',
  claiming: '正在领奖',
  retry: '原票再战',
  pending: '领取奖励 · 全部保留',
  done: '返回大厅',
  error: '刷新状态'
}

export function useBattle({ duel, record, onClose }: BattleProps) {
  const [position, setPosition] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [initial] = useState(() => [duel.hero.hp, duel.enemy.hp])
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
  const { revealing, progress, lanes } = useReveal(round)
  const disabled = revealing || (!record && duel.busy)
  const action = record
    ? finished
      ? '退出回放'
      : '下一回合'
    : duel.status === 'step'
    ? round
      ? `下一回合 · 第 ${duel.currentRound} 回合`
      : `开始第 ${duel.currentRound} 回合`
    : ACTION_LABELS[duel.status]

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

  function getHp(side: number) {
    const fighter = side ? source.enemy : source.hero
    const player = round?.players[side]
    const max = player?.max || fighter.max
    if (!revealing || !round) return { hp: player?.hp ?? fighter.hp, max }
    const before = previous?.attempt === round.attempt ? previous.players[side]?.hp : undefined
    return { hp: before ?? (!record && !index ? initial[side] : max), max }
  }

  return {
    /** 当前展示的数据源（回放或实时对局） */
    source,
    /** 当前展示的回合 */
    round,
    /** 此前可展开的回合数 */
    count,
    /** 是否已到回放最后一回合 */
    finished,
    /** 是否正在播放本回合揭晓动画 */
    revealing,
    /** 回合揭晓动画进度 */
    progress,
    /** 当前回合交锋路数 */
    lanes,
    /** 主按钮是否禁用 */
    disabled,
    /** 主按钮文案 */
    action,
    /** 是否展开此前回合 */
    expanded,
    /** 更新是否展开此前回合 */
    setExpanded,
    /** 切换回放回合 */
    move,
    /** 主按钮点击 */
    handleAction,
    /** 读取一方在动画关键帧的血量 */
    getHp,
    /** 当前展示的回合下标 */
    index
  }
}

/** 单回合揭晓动画 */
function useReveal(round?: DuelRoundData) {
  const active = useActive()
  const [settled, setSettled] = useState<DuelRoundData>()
  const progress = useMemo(() => new Animated.Value(round ? 0 : 1), [round])
  const lanes = round
    ? Math.max(
        round.plans[0]?.actions.length || 0,
        round.plans[1]?.actions.length || 0,
        round.lanes.length
      )
    : 0
  const revealing = !!round && round !== settled
  useEffect(() => {
    if (!revealing) return
    if (!active || !lanes) {
      progress.setValue(1)
      setSettled(round)
      return
    }
    progress.setValue(0)
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 170 + (lanes - 1) * 85,
      easing: Easing.linear,
      useNativeDriver: true
    })
    animation.start(({ finished }) => {
      if (!finished) return
      setSettled(round)
      if (round.players.some(player => player.damage > 0)) feedback(true)
    })
    return () => animation.stop()
  }, [active, lanes, progress, revealing, round])
  return {
    /** 回合揭晓动画进度 */
    progress,
    /** 是否正在播放揭晓动画 */
    revealing,
    /** 当前回合交锋路数 */
    lanes
  }
}
