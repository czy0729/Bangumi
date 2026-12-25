/*
 * @Author: czy0729
 * @Date: 2023-12-17 04:52:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 */
import type { Loaded } from '@types'

export const STATE = {
  step: 0,

  /** 参与者展开 */
  showParticipants: true,
  loading: false,
  loadingMore: false,

  /** 参与者已加载完所有页 (含空页/不足一页) */
  participantsDone: false,

  /** 提交用整数金额 */
  amount: 5000,

  /** 输入框文本草稿 */
  amountText: '5000',

  /** 页面初始化完成 */
  _loaded: 0 as Loaded
}
