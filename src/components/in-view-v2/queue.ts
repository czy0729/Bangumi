/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 每个页面状态共用一个订阅，按触发坐标降序排列
 */
import { autorun } from 'mobx'
import { isInViewVisible } from '../in-view/utils'

import type { ActivationGroup, Viewport } from './types'

const queues = new WeakMap<Viewport, ReturnType<typeof createQueue>>()

function locate(groups: ActivationGroup[], y: number) {
  let left = 0
  let right = groups.length
  while (left < right) {
    const mid = (left + right) >>> 1
    if (groups[mid].y > y) left = mid + 1
    else right = mid
  }
  return left
}

function createQueue(viewport: Viewport) {
  const groups: ActivationGroup[] = []
  const dispose = autorun(() => {
    const bottom = viewport.visibleBottom
    if (!groups.length || typeof bottom !== 'number') return

    while (groups.length && groups[groups.length - 1].y <= bottom) {
      const group = groups.pop()
      for (const notify of group.listeners) notify()
    }
    if (!groups.length) release()
  })

  function release() {
    if (queues.get(viewport) !== add) return
    queues.delete(viewport)
    dispose()
  }

  function add(y: number, notify: () => void) {
    const index = locate(groups, y)
    let group = groups[index]
    if (group?.y !== y) {
      group = { y, listeners: new Set() }
      groups.splice(index, 0, group)
    }
    group.listeners.add(notify)

    return () => {
      if (!group.listeners.delete(notify) || group.listeners.size) return
      const position = locate(groups, y)
      if (groups[position] !== group) return
      groups.splice(position, 1)
      if (!groups.length) release()
    }
  }

  return add
}

export function waitForY(viewport: Viewport, y: number, notify: () => void) {
  if (isInViewVisible(viewport.visibleBottom, y)) {
    notify()
    return
  }

  let add = queues.get(viewport)
  if (!add) {
    add = createQueue(viewport)
    queues.set(viewport, add)
  }
  return add(y, notify)
}
