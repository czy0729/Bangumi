/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 近期回放常量
 */
import type { DuelResult } from '../../types'

/** 对局结果单字 */
export const OUTCOME: Record<DuelResult, string> = {
  win: '胜',
  lose: '负',
  draw: '平',
  '': '—'
}
