/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:44:55
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:44:55
 */
import { useCallback, useSyncExternalStore } from 'react'

import type { PortalItem, PortalStore } from '../types'

/** 订阅单个门户的内容 */
export const usePortalItem = (manager: PortalStore, key: number): PortalItem | null => {
  const subscribe = useCallback(
    (listener: () => void) => manager.subscribeItem(key, listener),
    [key, manager]
  )
  const getSnapshot = useCallback(() => manager.getItem(key), [key, manager])

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
