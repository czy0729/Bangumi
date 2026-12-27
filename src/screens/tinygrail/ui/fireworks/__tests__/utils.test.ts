/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { ASCENT, createShow, GOLD } from '../ds'
import { createFireworksTrigger, createRefineTracker, qualifiesForFireworks } from '../utils'

describe('createShow', () => {
  it('即使随机源不变，相邻两场的开场、中段和压轴也不重复', () => {
    const first = createShow(() => 0)
    const second = createShow(() => 0, first.sequence)
    expect(second.sequence.every((part, i) => part !== first.sequence[i])).toBe(true)
    expect(second.bursts.map(item => item.delay)).not.toEqual(first.bursts.map(item => item.delay))
  })

  it('全部段落组合均错峰，且最后一朵的余烬熄灭后才结束', () => {
    const sequences = new Set<string>()
    const densities = new Set<number>()
    const counts = new Set<number>()
    for (let i = 0; i < 27; i++) {
      for (const value of [0, 0.5, 0.999]) {
        const draws = [
          value,
          value,
          (i % 3) / 3,
          (Math.floor(i / 3) % 3) / 3,
          Math.floor(i / 9) / 3
        ]
        const { bursts, sequence, duration } = createShow(() => draws.shift() ?? value)
        sequences.add(sequence.join(','))
        counts.add(bursts.length)
        expect(bursts[0].delay).toBe(0)
        bursts.forEach(({ density, x, y, delay, bloom, trail }, index) => {
          densities.add(density)
          expect(x > 0.1 && x < 0.9 && y > 0.15 && y < 0.65).toBe(true)
          if (index) expect(delay - bursts[index - 1].delay).toBeGreaterThan(230)
          expect(density).toBeGreaterThan(50)
          expect(bloom).toBeGreaterThan(trail * 1000)
        })
        expect(bursts[bursts.length - 1].color).toBe(GOLD)
        expect(duration).toBe(Math.max(...bursts.map(b => b.delay + ASCENT + b.bloom)))
      }
    }
    expect(sequences.size).toBe(27)
    expect(densities.size).toBeGreaterThan(8)
    expect([...counts].sort()).toEqual([3, 4, 5, 6, 7, 8])
  })
})

function log(Id: number, Type: number = 3, Amount: number = 15) {
  return { Id, Type, Amount }
}

describe('qualifiesForFireworks', () => {
  it('仅奇迹和成功升至 +15 及以上触发，未收到回执时不触发', () => {
    expect(qualifiesForFireworks()).toBe(false)
    expect(qualifiesForFireworks({ Outcome: 0, FinalLevel: 15 })).toBe(true)
    expect(qualifiesForFireworks({ Outcome: 1, FinalLevel: 16 })).toBe(true)
    expect(qualifiesForFireworks({ Outcome: 1, FinalLevel: 14 })).toBe(false)
    expect(qualifiesForFireworks({ Outcome: 2, FinalLevel: 15 })).toBe(false)
    expect(qualifiesForFireworks({ Outcome: 3, FinalLevel: 15 })).toBe(false)
    expect(qualifiesForFireworks({ Outcome: 4, FinalLevel: 0 })).toBe(false)
  })
})

describe('createFireworksTrigger', () => {
  const mine = { ...log(2), CharacterId: 23, UserId: '7', UserName: 'me' }

  it('日志先到也只消费一次，之后同角色同等级仍可触发', () => {
    const tracker = createRefineTracker()
    const trigger = createFireworksTrigger(tracker)
    trigger([log(1)])
    const finish = tracker.begin(23, '7', 'me', 13)
    expect(trigger([mine])).toBe(false)
    finish({ Outcome: 0, FinalLevel: 15 })
    expect(trigger([mine])).toBe(false)
    expect(trigger([{ ...mine, Id: 3 }])).toBe(true)
  })

  it('回执先到时去重，保留他人、其他角色、其他等级和同批独立事件', () => {
    const tracker = createRefineTracker()
    const trigger = createFireworksTrigger(tracker)
    trigger([log(1)])
    tracker.begin(23, '7', 'me', 14)({ Outcome: 1, FinalLevel: 15 })
    expect(trigger([{ ...mine, UserId: '8' }])).toBe(true)
    expect(trigger([{ ...mine, Id: 3, CharacterId: 24 }])).toBe(true)
    expect(trigger([{ ...mine, Id: 4, Amount: 16 }])).toBe(true)
    expect(trigger([{ ...mine, Id: 5 }])).toBe(false)
    tracker.begin(23, '7', 'me', 14)({ Outcome: 1, FinalLevel: 15 })
    expect(trigger([{ ...mine, Id: 6 }, log(7)])).toBe(true)
    expect(trigger([log(7), { ...mine, Id: 6 }])).toBe(false)
  })

  it('资产尚未加载时按用户名匹配，不跳过他人的日志', () => {
    const tracker = createRefineTracker()
    const trigger = createFireworksTrigger(tracker)
    trigger([log(1)])
    tracker.begin(23, '', 'me', 14)({ Outcome: 1, FinalLevel: 15 })
    expect(trigger([{ ...mine, UserName: 'other' }])).toBe(true)
    expect(trigger([{ ...mine, Id: 3 }])).toBe(false)
  })

  it('请求失败释放登记，超时未匹配不吞后续日志', () => {
    jest.useFakeTimers()
    try {
      const tracker = createRefineTracker()
      const trigger = createFireworksTrigger(tracker)
      trigger([log(1)])
      tracker.begin(23, '7', 'me', 14)()
      expect(trigger([mine])).toBe(true)
      tracker.begin(23, '7', 'me', 14)({ Outcome: 1, FinalLevel: 15 })
      jest.advanceTimersByTime(61000)
      expect(trigger([{ ...mine, Id: 3 }])).toBe(true)
    } finally {
      jest.useRealTimers()
    }
  })

  it('首批静默，重复和过期记录不触发', () => {
    const trigger = createFireworksTrigger()
    expect(trigger([log(12), log(11)])).toBe(false)
    expect(trigger([log(10)])).toBe(false)
    expect(trigger([log(12)])).toBe(false)
  })

  it.each([3, 4])('精炼类型 %i 从 +15 开始触发', type => {
    const trigger = createFireworksTrigger()
    trigger([log(1)])
    expect(trigger([log(2, type, 14)])).toBe(false)
    expect(trigger([log(3, type, 15)])).toBe(true)
    expect(trigger([log(4, type, 16)])).toBe(true)
  })

  it('只看新增精炼，不把冲星、攻击和星之力计入', () => {
    const trigger = createFireworksTrigger()
    trigger([log(1)])
    expect(trigger([log(4, 5, 400), log(3, 1, 200), log(2, 0, 100), log(1)])).toBe(false)
    expect(trigger([log(4, 4)])).toBe(false)
  })

  it('合并整批并推进到最大记录号，不因顺序或交叠重放', () => {
    const trigger = createFireworksTrigger()
    trigger([log(1)])
    expect(trigger([log(6, 0), log(3), log(5, 4), log(1)])).toBe(true)
    expect(trigger([log(5, 4), log(6, 0)])).toBe(false)
    expect(trigger([log(7), log(6, 0)])).toBe(true)
  })
})
