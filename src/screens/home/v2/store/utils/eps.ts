/*
 * @Author: czy0729
 * @Date: 2026-08-27 02:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 10:00:00
 *
 * 首页章节纯函数: 未看章节计算与观看集数统计
 */
import { systemStore } from '@stores'
import { findLastIndex } from '@utils'

import type { UserProgress } from '@stores/user/types'
import type { Ep } from '@stores/subject/types'

export { getMainEps as getEpsNoSp } from '@utils/subject/progress'

/** 获取排除 SP 章节的数量 */
export function getEpsCount(
  subject: { eps?: readonly Ep[]; eps_count?: number },
  filterZero: boolean = true
) {
  try {
    if (subject?.eps && typeof subject.eps === 'object') {
      const { length } = subject.eps.filter(item => {
        if (filterZero) return item.type === 0 && item.sort != 0
        return item.type === 0
      })
      if (length) return length
    }

    if (subject?.eps_count) return subject.eps_count

    return 0
  } catch {
    return subject?.eps_count || 0
  }
}

/** 获取第一个未看章节的索引 */
export function getFirstUnwatchedIndex(eps: Ep[], userProgress: UserProgress) {
  return eps.findIndex(item => userProgress[item.id] !== '看过')
}

/** 获取最后一个已看章节的索引 */
export function getLastWatchedIndex(eps: Ep[], userProgress: UserProgress) {
  return findLastIndex(eps, (item: Ep) => userProgress[item.id] === '看过')
}

/** 获取下一个未看章节 */
export function getNextWatchEp(eps: Ep[], userProgress: UserProgress) {
  return eps.find(item => !userProgress[item.id]) || {}
}

/** 获取当前放送的章节集数 */
export function getCurrentOnAir(eps: readonly Ep[]) {
  const reversed = eps.slice().reverse()

  // 若第一集为第 0 集, +1
  const flagZero = reversed.length && reversed[reversed.length - 1].sort === 0
  const current = reversed.find(item => item.status === 'Air')?.sort || 0
  return flagZero && current ? current + 1 : current
}

/** 获取已放送 (Air) 章节的数量: 章节编号可能非 1 开始, 不能直接用 sort 当数量 */
export function getAiredCount(eps: readonly Ep[]) {
  return (eps || []).filter(item => item.status === 'Air').length
}

/** 判断章节是否从第 0 集开始 */
export function isZeroBasedEps(eps: readonly Ep[]) {
  return eps.length > 0 && eps[0].sort === 0
}

/** 获取最后一个已看章节的集数 */
export function getLastWatchedSort(eps: readonly Ep[], userProgress: UserProgress) {
  const reversed = eps.slice().reverse()
  const item = reversed.find(item => userProgress[item.id] === '看过')
  if (!item) return undefined

  return isZeroBasedEps(eps) ? item.sort + 1 : item.sort
}

/** 检查是否存在未看的新章节 */
export function hasNewEp(eps: readonly Ep[], userProgress: UserProgress) {
  return eps.some(
    item => (item.status === 'Air' || item.status === 'Today') && !(item.id in userProgress)
  )
}

/** 检查是否存在已放送的章节 (只看章节状态, 与用户进度无关) */
export function hasAiredEp(eps: readonly Ep[]) {
  return eps.some(item => item.status === 'Air' || item.status === 'Today')
}

/** 获取可见的章节范围 */
export function getVisibleEps(eps: Ep[], userProgress: UserProgress, maxLength: number) {
  const { length } = eps
  if (length <= maxLength) return eps

  // 第一个不为看过章节按钮的位置
  const index = getFirstUnwatchedIndex(eps, userProgress)

  // 找不到未看集数, 可以看作为全部看过, 返回最后的数据
  if (index === -1) return eps.slice(length - maxLength, length)

  // 长篇动画从最后看过开始显示
  if (systemStore.setting.homeEpStartAtLastWathed) {
    const lastIndex = getLastWatchedIndex(eps, userProgress)
    return eps.slice(Math.max(lastIndex, 0), lastIndex + maxLength)
  }

  // 找到第 1 个未看过的集数, 返回 1 个看过的集数和剩余的集数
  // 注意这里第一个值不能小于 0, 不然会返回空
  return eps.slice(Math.max(0, index - maxLength + 1), index + maxLength - 1)
}
