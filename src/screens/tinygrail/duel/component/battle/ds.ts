/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战与回放常量
 */
import type { DuelResult } from '../../types'

/** 对局结果标题 */
export const RESULTS: Record<DuelResult, string> = {
  win: '胜利',
  lose: '惜败',
  draw: '平局',
  '': '对局结束'
}
