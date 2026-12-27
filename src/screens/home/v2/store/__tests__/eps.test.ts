/*
 * @Author: czy0729
 * @Date: 2026-10-08 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-08 12:00:00
 */
import { getAiredCount, getCurrentOnAir, getEpsNoSp, getNextWatchEp } from '../utils/eps'

import type { Ep } from '@stores/subject/types'

/** 构造最小章节 */
function makeEp(sort: number, status: Ep['status'] = 'Air'): Ep {
  return {
    id: sort,
    sort,
    type: 0,
    status,
    name: '',
    name_cn: '',
    airdate: ''
  } as unknown as Ep
}

describe('getNextWatchEp', () => {
  it('未看目标按正篇排序取首个缺口，保留第 0 集，全部看过时无目标', () => {
    const first = { ...makeEp(0), id: 10 }
    const next = { ...makeEp(1), id: 11 }
    const last = { ...makeEp(2), id: 12 }
    const sp = { ...makeEp(0), id: 13, type: 1 as const }
    const eps = getEpsNoSp([last, sp, next, first])
    expect(getNextWatchEp(eps, { _loaded: 1 })).toBe(first)
    const watched = { _loaded: 1, 10: '看过', 12: '看过' } as const
    expect(getNextWatchEp(eps, watched)).toBe(next)
    expect(getNextWatchEp(eps, { ...watched, 11: '看过' })).toEqual({})
    expect(getNextWatchEp(eps, { ...watched, 11: '抛弃' })).toEqual({})
    expect(getNextWatchEp(eps, { _loaded: 1, 10: '想看', 11: '抛弃' })).toBe(last)
  })
})

describe('getAiredCount', () => {
  it('空章节返回 0', () => {
    expect(getAiredCount([])).toBe(0)
  })

  it('统计 status 为 Air 的章节数量', () => {
    expect(getAiredCount([makeEp(1), makeEp(2), makeEp(3, 'NA')])).toBe(2)
  })

  it('Today 不计入已放送', () => {
    expect(getAiredCount([makeEp(1), makeEp(2, 'Today')])).toBe(1)
  })

  // [回归] 章节非 1 开始时, sort 不能当作数量使用
  it('章节从第 2 集开始的条目, 放送到第 3 集返回 2 而不是 3', () => {
    const eps = [makeEp(2), makeEp(3), makeEp(4, 'NA'), makeEp(5, 'NA')]
    expect(getCurrentOnAir(eps)).toBe(3)
    expect(getAiredCount(eps)).toBe(2)
  })
})
