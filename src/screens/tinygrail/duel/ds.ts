/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战模块常量
 */

/** 每局最大回合数 */
export const DUEL_ROUNDS = 8

/** 页面阶段 */
export const DUEL_PAGE_STATUS = {
  loading: 'loading',
  choose: 'choose',
  starting: 'starting',
  acting: 'acting',
  step: 'step',
  retry: 'retry',
  pending: 'pending',
  claiming: 'claiming',
  done: 'done',
  error: 'error'
} as const
