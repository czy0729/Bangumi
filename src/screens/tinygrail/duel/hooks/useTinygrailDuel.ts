/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战页面状态与流程出口
 */
import { useDuelBattle } from './useDuelBattle'
import { useDuelLobby } from './useDuelLobby'
import { useDuelSession } from './useDuelSession'

export function useTinygrailDuel() {
  const session = useDuelSession()
  const lobbyFlow = useDuelLobby(session)
  const battleFlow = useDuelBattle(session)

  return {
    /** 当前页面阶段 */
    status: session.status,
    /** 当前提示文案 */
    message: session.message,
    /** 是否免费练习 */
    practice: session.practice,
    /** 当前回合数 */
    currentRound: session.currentRound,
    /** 我方选手 */
    hero: session.hero,
    /** 对手选手 */
    enemy: session.enemy,
    /** 已进行的回合记录 */
    rounds: session.rounds,
    /** 对局结果 */
    result: session.result,
    /** 领奖奖励列表 */
    bonus: session.bonus,
    /** 消耗费用 */
    fee: session.fee,
    /** 持有股份 */
    held: session.held,
    /** 净变化 */
    net: session.net,
    /** 本地历史记录 */
    history: session.history,
    /** 大厅状态 */
    lobby: session.lobby,
    /** 是否请求中 */
    busy: session.busy,
    /** 可选出战圣殿 */
    heroes: session.heroes,
    /** 可选圣殿总数 */
    heroTotal: session.heroTotal,
    /** 选择出战圣殿 */
    selectHero: session.selectHero,
    /** 选择玩法开局 */
    startMode: lobbyFlow.startMode,
    /** 出牌一次 */
    nextStep: battleFlow.nextStep,
    /** 原票再战 */
    retryStart: lobbyFlow.retryStart,
    /** 领奖 */
    claimRewards: battleFlow.claimRewards,
    /** 保留回合刷新 */
    reloadKeepRounds: lobbyFlow.reloadKeepRounds,
    /** 重置刷新 */
    restart: lobbyFlow.restart
  }
}
