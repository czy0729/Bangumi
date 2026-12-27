/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 首页与条目页的正篇排序和「看到」集数
 */
import type { Ep } from '@stores/subject/types'
import type { EpId } from '@types'

/** 正篇按章节编号升序排列 */
export function getMainEps(eps: readonly Ep[] | undefined) {
  const list: readonly Ep[] = Array.isArray(eps) ? eps : []
  return list.filter(ep => ep?.type === 0).sort((a, b) => a.sort - b.sort)
}

/** 接口接收正篇数量，章节编号不一定连续或从 1 开始 */
export function resolveWatchedSort(eps: readonly Ep[], id: EpId) {
  if (!/^[1-9]\d*$/.test(String(id))) return undefined

  const main = getMainEps(eps)
  const ids = new Set<string>()
  for (const ep of main) {
    const key = String(ep.id)
    if (!Number.isFinite(ep.sort) || !/^[1-9]\d*$/.test(key) || ids.has(key)) return undefined
    ids.add(key)
  }

  const index = main.findIndex(ep => String(ep.id) === String(id))
  return index === -1 ? undefined : index + 1
}
