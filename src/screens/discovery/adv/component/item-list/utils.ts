/*
 * @Author: czy0729
 * @Date: 2022-08-28 15:43:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * 找 Gal 列表布局条目缩略图工具
 */
import { CDN_ADV } from '@constants'

import type { SubjectId } from '@types'

/** 截图数量上限, 挡住脏数据导致的超大 new Array */
const MAX_LENGTH = 100

export function getThumbs(subjectId: SubjectId, length: number, thumb: boolean = true) {
  if (!Number.isInteger(length) || length <= 0) return []

  /** 超出上限截断展示, 不整条丢弃 */
  return new Array(Math.min(length, MAX_LENGTH))
    .fill('')
    .map((_item, index) => CDN_ADV(subjectId, index, thumb))
}
