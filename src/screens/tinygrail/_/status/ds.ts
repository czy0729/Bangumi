/*
 * @Author: czy0729
 * @Date: 2026-06-16 10:00:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
export const GEMS = {
  bid: { shape: 'M3 1H9L12 4 6 12 0 4Z', facet: 'M0 4L3 1H9L12 4H8L6 12 4 4Z' },
  asks: { shape: 'M6 0L12 8 9 11H3L0 8Z', facet: 'M0 8L6 0 4 8H8L6 0 12 8Z' },
  auction: { shape: 'M3 1H9L12 6 9 11H3L0 6Z', facet: 'M3 1H9L6 6H0Z M6 6H12L9 11Z' }
} as const

export const LABEL_CANCEL_BID = '取消买单'

export const LABEL_CANCEL_ASK = '取消卖单'

export const LABEL_CANCEL_AUCTION = '取消竞拍'

export const MSG_CONFIRM_FEE = '周六取消需要收取手续费，确定取消？'

export const MSG_FAIL = '操作失败，请重试'
