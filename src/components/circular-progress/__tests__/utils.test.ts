/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:40:00
 */
import { COMPLETE_DURATION, SEGMENT_DURATION } from '../ds'
import {
  clampPercent,
  createTransitionQueue,
  getCircularMetrics,
  getProgressPercent,
  getSegmentDuration
} from '../utils'

import type { TransitionRun } from '../types'

describe('getProgressPercent', () => {
  it('正常进度取整 (向下)', () => {
    expect(getProgressPercent(1, 2)).toBe(50)
    expect(getProgressPercent(1, 3)).toBe(33)
    expect(getProgressPercent(999, 1000)).toBe(99)
    expect(getProgressPercent(100, 100)).toBe(100)
  })

  it('total 非法时返回 null (走不确定态)', () => {
    expect(getProgressPercent(100, 0)).toBeNull()
    expect(getProgressPercent(100, -1)).toBeNull()
    expect(getProgressPercent(100, NaN)).toBeNull()
    expect(getProgressPercent(100, Infinity)).toBeNull()
  })

  it('还没收到字节时返回 null, 不显示 0%', () => {
    expect(getProgressPercent(0, 100)).toBeNull()
    expect(getProgressPercent(-1, 100)).toBeNull()
  })

  it('不足 1% 也返回 null (引擎首个事件约 0.5%, 不该先闪一个 0%)', () => {
    expect(getProgressPercent(1, 200)).toBeNull()
    expect(getProgressPercent(1, 1000)).toBeNull()
    expect(getProgressPercent(4, 1000)).toBeNull()
    // 跨过 1% 立即给出 1
    expect(getProgressPercent(2, 200)).toBe(1)
  })

  it('loaded 非法时返回 null', () => {
    expect(getProgressPercent(NaN, 100)).toBeNull()
    expect(getProgressPercent(Infinity as unknown as number, Infinity)).toBeNull()
  })

  it('loaded 超过 total 时收敛到 100 (部分实现的字节口径含头部)', () => {
    expect(getProgressPercent(120, 100)).toBe(100)
  })
})

describe('clampPercent', () => {
  it('四舍五入并收敛到 0-100', () => {
    expect(clampPercent(120)).toBe(100)
    expect(clampPercent(-5)).toBe(0)
    expect(clampPercent(33.33)).toBe(33)
    expect(clampPercent(99.6)).toBe(100)
    expect(clampPercent(0)).toBe(0)
    expect(clampPercent(100)).toBe(100)
  })

  it('非有限数按 0 处理', () => {
    expect(clampPercent(NaN)).toBe(0)
    expect(clampPercent(Infinity)).toBe(0)
    expect(clampPercent(-Infinity)).toBe(0)
  })
})

describe('getCircularMetrics', () => {
  it('半径扣掉半个线宽, 周长为 2πr', () => {
    const { radius, circumference } = getCircularMetrics(40, 4)
    expect(radius).toBe(18)
    expect(circumference).toBeCloseTo(2 * Math.PI * 18, 6)
  })

  it('线宽大于尺寸时不出现负半径', () => {
    expect(getCircularMetrics(4, 8).radius).toBe(0)
    expect(getCircularMetrics(4, 8).circumference).toBe(0)
  })
})

describe('getSegmentDuration', () => {
  it('收尾到 100% 的段走满 COMPLETE_DURATION, 其余段为 SEGMENT_DURATION', () => {
    expect(getSegmentDuration(100)).toBe(COMPLETE_DURATION)
    expect(getSegmentDuration(99)).toBe(SEGMENT_DURATION)
    expect(getSegmentDuration(0)).toBe(SEGMENT_DURATION)
  })
})

/** 手动推进的播放器: 记录每一段, 由用例决定何时结束 */
function createHarness() {
  const segments: { to: number; duration: number; end: (finished: boolean) => void }[] = []
  const set = jest.fn()
  const settled: number[] = []
  const run: TransitionRun = (to, duration, onEnd) => {
    segments.push({ to, duration, end: onEnd })
    return () => onEnd(false)
  }
  const queue = createTransitionQueue({ set, run, onSettled: value => settled.push(value) })

  /** 结束当前段 */
  const finish = () => segments[segments.length - 1].end(true)

  return { queue, segments, set, settled, finish }
}

describe('createTransitionQueue', () => {
  it('空闲时推入目标立即开始一段过渡, 播放中不回调静止', () => {
    const { queue, segments, set, settled } = createHarness()

    queue.push(40)

    expect(segments).toHaveLength(1)
    expect(segments[0].to).toBe(40)
    expect(segments[0].duration).toBe(SEGMENT_DURATION)
    expect(set).not.toHaveBeenCalled()
    expect(settled).toEqual([])
  })

  it('到 100% 的收尾段使用 COMPLETE_DURATION', () => {
    const { queue, segments } = createHarness()

    queue.push(100)

    expect(segments[0].duration).toBe(COMPLETE_DURATION)
  })

  it('播放中的新目标合并成下一段终点, 后到覆盖先到', () => {
    const { queue, segments, finish } = createHarness()

    queue.push(40)
    queue.push(50)
    queue.push(60)
    expect(segments).toHaveLength(1)

    finish()

    expect(segments).toHaveLength(2)
    expect(segments[1].to).toBe(60)
  })

  it('一段播完且无待播目标时回调静止', () => {
    const { queue, settled, finish } = createHarness()

    queue.push(40)
    finish()

    expect(settled).toEqual([40])
  })

  it('下一段终点与当前同值时不再起播', () => {
    const { queue, segments, settled, finish } = createHarness()

    queue.push(40)
    queue.push(40)
    finish()

    expect(segments).toHaveLength(1)
    expect(settled).toEqual([40])
  })

  it('回落或同值的目标不过渡, 直接写入并静止', () => {
    const { queue, segments, set, settled, finish } = createHarness()

    queue.push(40)
    finish()
    set.mockClear()
    queue.push(20)

    expect(segments).toHaveLength(1)
    expect(set).toHaveBeenCalledWith(20)
    expect(settled).toEqual([40, 20])
  })

  it('[问题] jump 打断播放中的段并丢弃待播目标, 旧段的结束回调不再推进', () => {
    const { queue, segments, set, settled, finish } = createHarness()

    queue.push(40)
    queue.push(60)
    queue.jump(0)

    expect(set).toHaveBeenLastCalledWith(0)
    expect(settled).toEqual([0])

    finish()
    expect(segments).toHaveLength(1)
    expect(settled).toEqual([0])
  })

  it('[问题] stop 打断当前段且不回调静止, 之后仍可推入', () => {
    const { queue, segments, settled } = createHarness()

    queue.push(40)
    queue.stop()

    expect(settled).toEqual([])

    queue.push(30)
    expect(segments).toHaveLength(2)
    expect(segments[1].to).toBe(30)
  })

  it('run 内同步结束的段不会被当成仍在播放', () => {
    const played: number[] = []
    const settled: number[] = []
    const queue = createTransitionQueue({
      set: () => {},
      run: (to, _duration, onEnd) => {
        played.push(to)
        onEnd(true)
        return () => {}
      },
      onSettled: value => settled.push(value)
    })

    queue.push(40)
    queue.push(60)

    expect(played).toEqual([40, 60])
    expect(settled).toEqual([40, 60])
  })
})
