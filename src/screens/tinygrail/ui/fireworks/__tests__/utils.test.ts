/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { ASCENT, createShow, GOLD } from '../ds'
import { createFireworksTrigger } from '../utils'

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

describe('createFireworksTrigger', () => {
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
