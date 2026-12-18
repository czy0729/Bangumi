/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 21:40:00
 *
 * 组件生命周期内共享的定时器包, 卸载时自动清理
 */
import { useEffect, useState } from 'react'
import { createTimerBag } from '../throttle'

import type { TimerBag } from '../throttle'

/** 组件生命周期内共享的定时器包, 卸载时自动清理 */
export default function useTimerBag(): TimerBag {
  const [timers] = useState(createTimerBag)

  useEffect(() => {
    return () => {
      timers.clear()
    }
  }, [timers])

  return timers
}
