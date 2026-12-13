/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 *
 * 评分按钮组的本地分数状态与逐级动画
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { getRating } from '@utils'
import { useStableFn } from '@utils/hooks'
import { FROZEN_FN } from '@constants'
import { STEP_DELAY, STEP_LIMIT } from './ds'

import type { Options } from './types'

export function useStarGroup({ value = 0, onChange = FROZEN_FN }: Options) {
  const [current, setCurrent] = useState(value || 0)
  // 动画过程中保持旧文案, 与旧实现一致
  const [text, setText] = useState(() => getRating(value || 0))

  const currentRef = useRef(current)
  currentRef.current = current

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = useCallback(() => {
    timersRef.current.forEach(timer => clearTimeout(timer))
    timersRef.current = []
  }, [])

  // 仅当外部 value 真的变化时同步, 并取消进行中的动画
  const [syncedValue, setSyncedValue] = useState(value)
  if (value !== syncedValue) {
    clearTimers()
    setSyncedValue(value)
    setCurrent(value || 0)
    setText(getRating(value || 0))
  }

  useEffect(() => clearTimers, [clearTimers])

  const clear = useCallback(() => {
    clearTimers()
    setCurrent(0)
    setText(getRating(0))
    onChange(0)
  }, [clearTimers, onChange])

  // 动画结束回写时再取最新 onChange, 避免延迟到步进末尾仍用点击那一刻的引用
  const commit = useStableFn((next: number) => onChange(next))

  const change = useStableFn((item: number) => {
    clearTimers()
    const base = currentRef.current
    const target = base / 2 >= item ? item * 2 - 1 : item * 2
    const direction = target > base ? 1 : -1

    let step = 0
    for (let i = 0; i <= Math.abs(base - target); i += 1) {
      step += 1
      if (step > STEP_LIMIT) return

      const nextValue = base + direction * i
      const isFinal = nextValue === target
      timersRef.current.push(
        setTimeout(() => {
          setCurrent(nextValue)
          if (isFinal) {
            setText(getRating(target))
            commit(target)
          }
        }, STEP_DELAY * i)
      )
    }
  })

  const handlersRef = useRef(new Map<number, () => void>())
  const getStarHandler = useCallback(
    (item: number) => {
      const handlers = handlersRef.current
      let handler = handlers.get(item)
      if (!handler) {
        handler = () => change(item)
        handlers.set(item, handler)
      }

      return handler
    },
    [change]
  )

  return { current, text, clear, getStarHandler }
}

export default useStarGroup
