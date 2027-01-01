/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 *
 * 列表快速滚动期间暂停骨架扫光
 */
import { createContext, useRef, useState } from 'react'
import { observable, runInAction } from 'mobx'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'

import type { ScrollEvent } from '@types'

const FAST_SCROLL_DP_PER_MS = 1
const RESUME_DELAY = 160

export const SkeletonScrollContext = createContext({ paused: false })

export function useSkeletonScroll(onScroll?: (event: ScrollEvent) => void) {
  const [motion] = useState(() => observable({ paused: false }))
  const last = useRef({ time: 0, y: 0, resumeAt: 0 })
  const timers = useTimerBag()

  const resume = useStableFn(() => {
    const remaining = last.current.resumeAt - Date.now()
    if (remaining > 0) {
      timers.after(remaining, resume, 'shimmer')
      return
    }
    runInAction(() => {
      motion.paused = false
    })
  })
  const handleScroll = useStableFn((event: ScrollEvent) => {
    const { y } = event.nativeEvent.contentOffset
    const time = event.timeStamp || Date.now()
    const elapsed = time - last.current.time
    if (
      last.current.time &&
      elapsed > 0 &&
      elapsed < RESUME_DELAY &&
      Math.abs(y - last.current.y) >= elapsed * FAST_SCROLL_DP_PER_MS
    ) {
      last.current.resumeAt = Date.now() + RESUME_DELAY
      if (!motion.paused) {
        runInAction(() => {
          motion.paused = true
        })
        timers.after(RESUME_DELAY, resume, 'shimmer')
      }
    }
    last.current.time = time
    last.current.y = y
    onScroll?.(event)
  })

  return { motion, handleScroll }
}
