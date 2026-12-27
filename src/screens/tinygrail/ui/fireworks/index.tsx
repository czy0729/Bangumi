/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 小圣杯前台精炼烟花
 */
import { useEffect } from 'react'
import { observer } from 'mobx-react'
import { systemStore, tinygrailStore } from '@stores'
import { useAppState, useTimerBag } from '@utils/hooks'
import { playFireworks, stopFireworks } from './api'
import { createFireworksTrigger } from './utils'

const POLL_INTERVAL = 15000

function GrailFireworks() {
  const active = useAppState()
  const enabled = systemStore.setting.tinygrailFireworks !== false
  const timers = useTimerBag()

  useEffect(() => {
    if (!active) return
    if (!enabled) return stopFireworks

    const shouldPlay = createFireworksTrigger()
    tinygrailStore.onStarLogs = items => {
      if (shouldPlay(items)) playFireworks()
    }
    const poll = () => {
      tinygrailStore.fetchStarLogPage().catch(error => tinygrailStore.error('fetchStarLogPage', error))
    }
    poll()
    const cancel = timers.every(POLL_INTERVAL, poll)
    return () => {
      cancel()
      tinygrailStore.onStarLogs = undefined
      stopFireworks()
    }
  }, [active, enabled, timers])

  return null
}

export default observer(GrailFireworks)
