/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富可见金额
 */
import { summarizeEntries } from '@tinygrail/ui/tree-map/utils'

import type { TinygrailCalculateRichType } from '@types'
import type { Member } from './types'

export function summarize(list: Member[], metric: TinygrailCalculateRichType, hidden: string[]) {
  const excluded = new Set(hidden)
  const field = metric === 'balance' ? 'total' : metric
  return summarizeEntries(
    list
      .filter(item => !excluded.has(String(item.userId)))
      .map(item => ({
        id: item.userId,
        name: item.nickname || String(item.userId),
        avatar: item.avatar,
        amount: Number(item[field])
      }))
  )
}
