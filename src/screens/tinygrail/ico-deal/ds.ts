/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 *
 * ICO 详情页面业务常量
 */
export const AMOUNT_MIN = 5000
export const AMOUNT_STEP = 1000

/** 注资二次确认阈值: 达到该金额时确认不可退回 */
export const AMOUNT_CONFIRM = 100000

/** 大额注资提示阈值: 超过该金额且本轮资金达标但人数不足时二次确认 */
export const AMOUNT_WARN = 1000000

export const PARTICIPANT_PAGE_SIZE = 20

export const PARTICIPANT_EVENT = {
  id: 'ICO交易.跳转'
} as const
