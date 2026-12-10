/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 06:45:20
 *
 * Portal 外部 store: 只负责数据, 不依赖 React
 */
import type { ReactNode } from 'react'
import type { PortalItem, PortalStore } from './types'

type Listener = () => void

/** 按 priority / key 稳定排序 */
function sortItems(items: Map<number, PortalItem>): number[] {
  return [...items.values()]
    .sort((a, b) => a.priority - b.priority || a.key - b.key)
    .map(item => item.key)
}

/**
 * Portal 外部 store
 * - keys 只在增删/排序变化时通知 Host
 * - children 更新只通知对应的 item, 不再重渲染整个 Host
 */
export function createPortalStore(): PortalStore {
  const items = new Map<number, PortalItem>()
  let keys: number[] = []
  const keysListeners = new Set<Listener>()
  const itemListeners = new Map<number, Set<Listener>>()
  /** 每个 priority 独立序号, 避免全局 key 增长造成层级溢出 */
  const orderSeeds = new Map<number, number>()

  const emitKeys = () => {
    keys = sortItems(items)
    keysListeners.forEach(listener => listener())
  }

  const emitItem = (key: number) => {
    itemListeners.get(key)?.forEach(listener => listener())
  }

  return {
    subscribeKeys: (listener: Listener) => {
      keysListeners.add(listener)
      return () => keysListeners.delete(listener)
    },

    getKeys: () => keys,

    subscribeItem: (key: number, listener: Listener) => {
      let listeners = itemListeners.get(key)
      if (!listeners) {
        listeners = new Set()
        itemListeners.set(key, listeners)
      }
      listeners.add(listener)

      return () => {
        listeners?.delete(listener)
        if (!listeners?.size) itemListeners.delete(key)
      }
    },

    getItem: (key: number) => items.get(key) || null,

    mount: (key: number, node: ReactNode, priority?: number) => {
      const previous = items.get(key)
      const level = priority === undefined ? previous?.priority ?? 0 : priority
      let order = previous?.order
      if (order === undefined || previous?.priority !== level) {
        order = orderSeeds.get(level) || 0
        orderSeeds.set(level, order + 1)
      }
      items.set(key, { key, children: node, priority: level, order })

      emitKeys()
      emitItem(key)
    },

    update: (key: number, node: ReactNode) => {
      const previous = items.get(key)
      if (!previous) return

      items.set(key, { ...previous, children: node })
      emitItem(key)
    },

    unmount: (key: number) => {
      const removed = items.get(key)
      if (!removed) return

      items.delete(key)
      if (![...items.values()].some(item => item.priority === removed.priority)) {
        orderSeeds.delete(removed.priority)
      }

      emitKeys()
      emitItem(key)
    }
  }
}
