/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战模块常量
 */
import { _ } from '@stores'

/** 主按钮文字颜色 */
export const DUEL_BUTTON_TEXT = '#272B30'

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

/** 可点击文字颜色 */
export function getDuelLinkColor() {
  return _.isDark ? _.colorWarning : '#905500'
}
