/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 星之力日志精炼事件
 */
import type { TinygrailStarLogItemRaw } from '@types'

const MIN_REFINE = 15

export function createFireworksTrigger() {
  let latestId: number | undefined

  return (items: readonly Pick<TinygrailStarLogItemRaw, 'Id' | 'Type' | 'Amount'>[]) => {
    const previous = latestId
    let trigger = false
    for (const { Id, Type, Amount } of items) {
      if (previous !== undefined && Id <= previous) continue
      latestId = Math.max(latestId ?? 0, Id)
      // 精炼成功和失败的 Amount 均为精炼值。
      if ((Type === 3 || Type === 4) && Amount >= MIN_REFINE) trigger = true
    }
    return previous !== undefined && trigger
  }
}
