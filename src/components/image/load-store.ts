/*
 * @Author: czy0729
 * @Date: 2026-12-11 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 00:00:00
 *
 * 图片加载完成信号: 只通知 Skeleton, 避免 loaded 状态更新带动 Image 重渲染
 */
import type { ImageLoadStore } from './types'

export function createImageLoadStore(): ImageLoadStore {
  let loaded = false
  const listeners = new Set<() => void>()

  const notify = () => listeners.forEach((listener: () => void) => listener())

  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    getSnapshot() {
      return loaded
    },

    markLoaded() {
      if (loaded) return

      loaded = true
      notify()
    },

    reset() {
      if (!loaded) return

      loaded = false
      notify()
    }
  }
}
