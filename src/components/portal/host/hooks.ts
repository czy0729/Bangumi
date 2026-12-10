/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 06:44:44
 */
import { useEffect, useRef } from 'react'
import { ADD_PORTAL_TYPE, REMOVE_PORTAL_TYPE } from '../ds'
import { TopViewEventEmitter } from '../api'
import { createPortalStore } from '../store'
import { applyQueue, mergePush } from '../utils'

import type { ReactNode } from 'react'
import type { PortalStore, QueueAction } from '../types'

/** Portal host 生命周期: 创建 store + 处理 mount 前队列 + 静态事件 */
export const usePortalHost = () => {
  const queueRef = useRef<QueueAction[]>([])
  const mountedRef = useRef(false)
  const storeRef = useRef<PortalStore | null>(null)

  if (!storeRef.current) storeRef.current = createPortalStore()
  const manager = storeRef.current

  useEffect(() => {
    // host 挂载后, 先处理 mount 前累积的队列
    applyQueue(queueRef.current, manager)
    queueRef.current = []
    mountedRef.current = true

    /** priority 经事件广播传入 (unknown), 归一为可选数字后使用, 非数字视为不传 */
    const onMount = (node: unknown, key: unknown, priority: unknown) => {
      const level = typeof priority === 'number' ? priority : undefined

      if (mountedRef.current) {
        manager.mount(key as number, node as ReactNode, level)
      } else {
        queueRef.current = mergePush(queueRef.current, {
          type: 'mount',
          key: key as number,
          children: node as ReactNode,
          priority: level
        })
      }
    }
    const onUnmount = (key: unknown) => {
      if (mountedRef.current) {
        manager.unmount(key as number)
      } else {
        queueRef.current = mergePush(queueRef.current, { type: 'unmount', key: key as number })
      }
    }

    const onMountSub = TopViewEventEmitter.addListener(ADD_PORTAL_TYPE, onMount)
    const onUnmountSub = TopViewEventEmitter.addListener(REMOVE_PORTAL_TYPE, onUnmount)
    return () => {
      mountedRef.current = false
      try {
        onMountSub.remove()
        onUnmountSub.remove()
      } catch (ex) {}
    }
  }, [manager])

  return { manager }
}
