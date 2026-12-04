/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:29
 *
 * 验证对话列表 key: 回复用 uid, 主吐槽回落到 id 且不随列表长度漂移
 */
import { keyExtractor } from '../utils'

import type { SayItem } from '@stores/timeline/types'

/** 构造吐槽条目 */
function item(partial: Record<string, unknown> = {}): SayItem {
  return { id: 1, uid: '', ...partial } as unknown as SayItem
}

describe('keyExtractor', () => {
  it('有 uid 时优先用 uid', () => {
    expect(keyExtractor(item({ uid: 'abc' }))).toBe('abc')
  })

  it('无 uid 时用 id 兜底', () => {
    expect(keyExtractor(item({ id: 42 }))).toBe('say-42')
  })

  it('同一条目在不同长度的列表中 key 相同', () => {
    const target = item({ id: 7 })
    const shortList = [target]
    const longList = [item({ id: 1 }), target, item({ id: 2 })]

    expect(longList.map(keyExtractor)[1]).toBe(shortList.map(keyExtractor)[0])
  })

  it('不同条目的 key 互不相同', () => {
    expect(keyExtractor(item({ id: 1 }))).not.toBe(keyExtractor(item({ id: 2 })))
    expect(keyExtractor(item({ uid: 'a' }))).not.toBe(keyExtractor(item({ uid: 'b' })))
  })
})
