/*
 * @Author: czy0729
 * @Date: 2022-01-25 15:50:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:30:00
 */
import { useEffect } from 'react'
import { BackHandler } from 'react-native'
import useLatest from './useLatest'

import type { NativeEventSubscription } from 'react-native'

type BackEntry = {
  id: number
  handler: () => boolean
}

const entries: BackEntry[] = []
let seq = 0
let subscription: NativeEventSubscription | null = null

/** 多个监听共存时按激活顺序后进先出，只让当前最上层监听消费返回键 */
function subscribe() {
  if (subscription || !entries.length) return

  subscription = BackHandler.addEventListener('hardwareBackPress', () => {
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      if (entries[i].handler()) return true
    }

    return false
  })
}

function clean() {
  if (entries.length || !subscription) return

  subscription.remove()
  subscription = null
}

/**
 * 自定义 Hook，用于处理物理返回键事件。
 *
 * @param handler 处理返回键按下事件的回调函数，返回`true`时阻止默认行为，返回`false`时允许默认行为。
 * @param enabled 是否激活监听。
 * @param bottom 是否固定在栈底兜底，不随挂载顺序变化。
 */
export default function useBackHandler(
  handler: () => boolean,
  enabled: boolean = true,
  bottom: boolean = false
): void {
  const handlerRef = useLatest(handler)

  useEffect(() => {
    if (!enabled) return

    const entry: BackEntry = {
      id: ++seq,
      handler: () => handlerRef.current()
    }
    if (bottom) entries.unshift(entry)
    else entries.push(entry)
    subscribe()

    return () => {
      const index = entries.findIndex(item => item.id === entry.id)
      if (index !== -1) entries.splice(index, 1)
      clean()
    }
  }, [bottom, enabled, handlerRef])
}
