/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 05:20:00
 *
 * 圆环进度的纯计算函数与串行过渡队列 (与渲染解耦, 便于单测)
 */
import { COMPLETE_DURATION, SEGMENT_DURATION } from './ds'

import type { TransitionQueue, TransitionQueueOptions } from './types'

/**
 * 计算整数百分比
 *  - total <= 0 (chunked / 服务端无 content-length) 或 loaded <= 0 (还没收到字节) 时返回 null,
 *    由调用方走不确定态
 *  - 不足 1% 也返回 null: 引擎首个进度事件通常在 0.5% 左右, floor 后是 0, 直接显示会
 *    先闪一下「空弧 + 0%」再跳到 1% (注释与用例的意图都是不出现 0%)
 *  - loaded > total (部分实现的字节口径含头部) 时收敛到 100
 * */
export function getProgressPercent(loaded: number, total: number): number | null {
  if (!Number.isFinite(loaded) || !Number.isFinite(total)) return null
  if (total <= 0 || loaded <= 0) return null

  const percent = Math.floor((loaded / total) * 100)
  if (percent <= 0) return null

  return Math.min(100, percent)
}

/**
 * 收敛到 0-100 的整数 (非有限数按 0)
 * 进度弧与中心文案必须用同一个收敛值, 否则会出现「满环 + 120%」或「33.33%」这类不一致
 * */
export function clampPercent(percent: number): number {
  if (!Number.isFinite(percent)) return 0

  return Math.max(0, Math.min(100, Math.round(percent)))
}

/** 圆环几何: 半径与周长 (stroke 居中在半径线上, 需要减去半个线宽) */
export function getCircularMetrics(size: number, strokeWidth: number) {
  const radius = Math.max(0, (size - strokeWidth) / 2)

  return {
    radius,
    circumference: 2 * Math.PI * radius
  }
}

/**
 * 一段过渡的时长: 收尾到 100% 的段固定走满 COMPLETE_DURATION, 其余段为 SEGMENT_DURATION
 *
 * @param to 终点进度
 * */
export function getSegmentDuration(to: number): number {
  return to === 100 ? COMPLETE_DURATION : SEGMENT_DURATION
}

/**
 * 串行过渡队列: 同一时刻只播一段, 播放中的新目标合并成下一段的终点 (后到覆盖先到)
 *
 * @param options 展示值写入、单段播放器与静止回调
 * */
export function createTransitionQueue({
  set,
  run,
  onSettled
}: TransitionQueueOptions): TransitionQueue {
  let current = 0
  let pending: number | null = null
  let stop: (() => void) | null = null

  const play = (target: number) => {
    // 回落或同值不过渡
    if (target <= current) {
      current = target
      set(target)
      onSettled(target)
      return
    }

    let ended = false
    const handle = run(target, getSegmentDuration(target), finished => {
      if (ended) return

      ended = true
      stop = null
      if (!finished) return

      current = target
      const next = pending
      pending = null
      if (typeof next === 'number' && next !== current) {
        play(next)
        return
      }
      onSettled(current)
    })
    // 结束回调在 run 内同步触发时句柄已失效
    if (!ended) stop = handle
  }

  const interrupt = () => {
    pending = null
    stop?.()
    stop = null
  }

  return {
    push(target: number) {
      if (stop) {
        pending = target
        return
      }
      play(target)
    },
    jump(target: number) {
      interrupt()
      current = target
      set(target)
      onSettled(target)
    },
    stop: interrupt
  }
}
