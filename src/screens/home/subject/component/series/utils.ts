/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 系列关系条目筛选
 */
import { RELATION_KEYS } from './ds'

import type { Ctx } from '../../types'
import type { Relations } from './types'

/** 按优先级取最多 2 个关系条目, 都没有时取系列 */
export function getRelations($: Ctx['$']): Relations {
  const relations: Relations = {}
  let count = 0

  for (const key of RELATION_KEYS) {
    const data = $[key]
    if (data && count < 2) {
      relations[key] = data
      count += 1
    }
  }

  if (count === 0 && $.subjectSeries) relations.subjectSeries = $.subjectSeries

  return relations
}
