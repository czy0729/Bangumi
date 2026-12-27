/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 近期回放常量
 */
import type { BadgeTone } from '@tinygrail/ui/badge/types'
import type { DuelResult } from '../../types'

/** 回放战绩标记 */
export const OUTCOME = {
  win: { label: '胜利', tone: 'share' },
  lose: { label: '惜败', tone: 'danger' },
  draw: { label: '平局', tone: 'neutral' },
  '': { label: '结束', tone: 'neutral' }
} as const satisfies Record<DuelResult, { label: string; tone: BadgeTone }>
