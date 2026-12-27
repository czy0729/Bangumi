/*
 * @Author: czy0729
 * @Date: 2026-08-24 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 「看到」按完整正篇目录定位章节
 */
import { resolveWatchedSort } from '@utils/subject/progress'

import type { Ep } from '@stores/subject/types'

function makeEp(id: number, sort: number, type: Ep['type'] = 0) {
  return { id, sort, type } as Ep
}

describe('resolveWatchedSort', () => {
  it('按升序正篇位置提交，保留第 0 集且不改变原始顺序', () => {
    const eps = Object.freeze([makeEp(13, 2), makeEp(12, 1), makeEp(11, 0)])
    expect(resolveWatchedSort(eps, 11)).toBe(1)
    expect(resolveWatchedSort(eps, '12')).toBe(2)
    expect(resolveWatchedSort(eps, 13)).toBe(3)
  })

  it.each([1, 2, 10, 13])('编号从 %i 开始，跳号及同号 SP 不影响正篇数量', first => {
    const eps = [makeEp(12, first + 2), makeEp(13, first, 1), makeEp(11, first)]
    expect(resolveWatchedSort(eps, 12)).toBe(2)
    expect(resolveWatchedSort(eps, 13)).toBeUndefined()
  })

  it('长篇使用完整目录位置', () => {
    const eps = Array.from({ length: 100 }, (_, i) => makeEp(i + 100, i + 1))
    expect(resolveWatchedSort(eps, 141)).toBe(42)
  })

  it('目录为空、目标不存在或标识不明确时不回退章节编号', () => {
    expect(resolveWatchedSort([], 3)).toBeUndefined()
    expect(resolveWatchedSort([makeEp(1, 14)], 14)).toBeUndefined()
    expect(resolveWatchedSort([makeEp(1, 1), makeEp(1, 2)], 1)).toBeUndefined()
    expect(resolveWatchedSort([makeEp(0, 1)], 0)).toBeUndefined()
    expect(resolveWatchedSort([makeEp(1, NaN), makeEp(2, 2)], 2)).toBeUndefined()
  })
})
