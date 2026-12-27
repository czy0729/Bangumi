/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 烟花画布事件与触觉反馈
 */
import { useEffect, useMemo, useRef } from 'react'
import { useStableFn, useTimerBag } from '@utils/hooks'
import { feedback } from '@utils/ui'
import { fireworksHTML } from './sparks'

import type { Props } from './types'

export function useFireworks({ show, onFinish }: Props) {
  const timers = useTimerBag()
  const source = useMemo(() => ({ html: fireworksHTML(show) }), [show])
  const last = useRef(-1)
  const receive = useStableFn((message: string) => {
    if (last.current === Infinity) return
    if (message === 'finish') {
      last.current = Infinity
      timers.clear()
      return onFinish()
    }
    if (!/^burst:\d+$/.test(message)) return

    const index = Number(message.slice(6))
    if (index <= last.current || index >= show.bursts.length) return
    last.current = index
    feedback(index < show.bursts.length - 1)
  })

  useEffect(() => {
    last.current = -1
    // 渲染进程未回传结束事件时释放全局播放锁。
    const cancel = timers.after(show.duration + 3000, () => receive('finish'))
    return () => {
      last.current = Infinity
      cancel()
    }
  }, [receive, show, timers])

  return { source, receive }
}
