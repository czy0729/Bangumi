/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 圣殿对战揭晓与操作边界
 */
import { act, renderHook } from '@testing-library/react-native'
import { feedback } from '@utils'
import { isAnimationDisabled } from '@utils/animation'
import { useActive } from '@utils/hooks'
import { useBattle } from '../component/battle/hooks'
import { getTiming } from '../component/battle/timing'

import type { BattleProps, Duel, DuelRecord, DuelRoundData } from '../types'

const mockFrames: ((result: { finished: boolean }) => void)[] = []

jest.mock('react-native', () => ({
  ...jest.requireActual<typeof import('react-native')>('react-native'),
  Animated: {
    Value: jest.fn(() => ({ setValue: jest.fn() })),
    timing: () => ({
      start: (fn: (typeof mockFrames)[number]) => mockFrames.push(fn),
      stop: jest.fn()
    })
  },
  Easing: { linear: jest.fn() }
}))
jest.mock('@constants', () => ({ USE_NATIVE_DRIVER: false }))
jest.mock('@utils', () => ({ feedback: jest.fn() }))
jest.mock('@utils/animation', () => ({ isAnimationDisabled: jest.fn() }))
jest.mock('@utils/hooks', () => ({
  useActive: jest.fn(),
  useStableFn: jest.requireActual<typeof import('@utils/hooks/useStableFn')>(
    '@utils/hooks/useStableFn'
  ).default
}))

function turn(round: number, hp: number, attempt: number = 1) {
  return {
    round,
    attempt,
    lanes: ['同招', '出售抢先 +10', '融资穿盾', '充能反击'],
    plans: [],
    players: [
      { hp, max: 100, damage: 10 },
      { hp: 90, max: 100, damage: 0 }
    ]
  } as DuelRoundData
}

function setup(rounds: DuelRoundData[] = [], replay: boolean = false) {
  const duel = {
    hero: { hp: 85, max: 100 },
    enemy: { hp: 90, max: 100 },
    rounds,
    status: 'step',
    busy: false,
    currentRound: 2,
    nextStep: jest.fn(),
    claimRewards: jest.fn()
  } as unknown as Duel
  const props: BattleProps = {
    duel,
    onClose: jest.fn(),
    record: replay ? ({ ...duel } as unknown as DuelRecord) : null
  }
  const hook = renderHook((input: BattleProps) => useBattle(input), { initialProps: props })
  return { ...hook, props, duel }
}

beforeEach(() => {
  mockFrames.length = 0
  jest.clearAllMocks()
  jest.mocked(useActive).mockReturnValue(true)
  jest.mocked(isAnimationDisabled).mockReturnValue(false)
})

it('旧回合静态恢复，下一次交锋后才更新 HP 和震动', () => {
  const { result, rerender, props, duel } = setup([turn(1, 85)])
  expect(result.current.revealing).toBe(false)
  act(() => {
    result.current.handleAction()
  })
  expect(duel.nextStep).toHaveBeenCalledTimes(1)
  rerender({
    ...props,
    duel: {
      ...duel,
      hero: { ...duel.hero, hp: 60 },
      currentRound: 3,
      rounds: [...duel.rounds, turn(2, 60)]
    }
  })
  expect(result.current.getHp(0)).toMatchObject({ hp: 85, delta: -25 })
  expect(feedback).not.toHaveBeenCalled()
  act(() => mockFrames[0]({ finished: true }))
  expect(result.current.getHp(0).hp).toBe(60)
  expect(feedback).toHaveBeenCalledTimes(1)
  expect(result.current.disabled).toBe(true)
  act(() => mockFrames[1]({ finished: true }))
  expect(result.current.disabled).toBe(false)
})

it('回放按剩余 HP 判断领先，交锋后才显示反超，平血清除领先', () => {
  const first = turn(1, 95)
  first.players[0].max = 120
  const { result } = setup([first, turn(2, 80), turn(3, 90)], true)
  act(() => mockFrames[0]({ finished: true }))
  act(() => mockFrames[1]({ finished: true }))
  expect(result.current.getHp(0)).toMatchObject({ lead: 5, reversed: false })
  act(() => result.current.move(1))
  expect(result.current.getHp(1)).toMatchObject({ lead: -5, reversed: false })
  act(() => mockFrames[2]({ finished: true }))
  expect(result.current.getHp(1)).toMatchObject({ lead: 10, reversed: true })
  expect(result.current.getHp(0).lead).toBe(-10)
  act(() => mockFrames[3]({ finished: true }))
  expect(result.current.getHp(1)).toMatchObject({ lead: 10, reversed: false })
  act(() => result.current.move(1))
  act(() => mockFrames[4]({ finished: true }))
  expect(result.current.getHp(0)).toMatchObject({ lead: 0, reversed: false })
})

it('揭晓期间不领奖也不响应过期回调', () => {
  const { result, rerender, props, duel } = setup()
  rerender({ ...props, duel: { ...duel, status: 'pending', rounds: [turn(2, 85)] } })
  act(() => {
    result.current.handleAction()
  })
  expect(duel.claimRewards).not.toHaveBeenCalled()
  act(() => mockFrames[0]({ finished: true }))
  act(() => mockFrames[1]({ finished: true }))
  expect(result.current.revealing).toBe(false)
  expect(feedback).toHaveBeenCalledTimes(1)
  act(() => {
    result.current.handleAction()
  })
  expect(duel.claimRewards).toHaveBeenCalledTimes(1)
  expect(duel.nextStep).not.toHaveBeenCalled()
})

it('回放跨局重置血量，回退静态恢复已结算回合，不触发实战请求', () => {
  const { result, duel } = setup([turn(1, 0), turn(1, 80, 2)], true)
  act(() => mockFrames[0]({ finished: true }))
  expect(result.current.getHp(0).hp).toBe(0)
  act(() => mockFrames[1]({ finished: true }))
  act(() => {
    result.current.handleAction()
  })
  expect(result.current.getHp(0).hp).toBe(100)
  act(() => result.current.move(-1))
  expect(result.current.getHp(0).hp).toBe(0)
  expect(duel.nextStep).not.toHaveBeenCalled()
})

it('失焦中断后不续播，系统减少动态效果时直接显示结果', () => {
  const { result, rerender, props } = setup([turn(1, 70), turn(2, 40)], true)
  jest.mocked(useActive).mockReturnValue(false)
  rerender(props)
  expect(result.current.getHp(0).hp).toBe(70)
  jest.mocked(useActive).mockReturnValue(true)
  rerender(props)
  expect(result.current.revealing).toBe(false)
  jest.mocked(isAnimationDisabled).mockReturnValue(true)
  act(() => result.current.move(1))
  expect(result.current.getHp(0).hp).toBe(40)
  expect(mockFrames).toHaveLength(1)
})

it('原票再战保留此前回合，出牌前不播放上一局结算', () => {
  const { result, rerender, props, duel } = setup([turn(8, 0)])
  rerender({ ...props, duel: { ...duel, currentRound: 1 } })
  expect(result.current.count).toBe(1)
  expect(result.current.round).toBeUndefined()
  expect(result.current.getHp(0).hp).toBe(85)
  expect(mockFrames).toHaveLength(0)
})

it('空回合不锁操作，追加行动限制总时长', () => {
  const round = turn(1, 70)
  round.lanes = []
  const { result } = setup([round], true)
  expect(result.current.disabled).toBe(false)
  expect(mockFrames).toHaveLength(0)
  round.lanes = Array(12).fill('追加行动')
  expect(getTiming(round).end).toBeLessThan(1400)
})
