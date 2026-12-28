/*
 * @Author: czy0729
 * @Date: 2024-04-21 16:39:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-28 01:20:14
 */
import { systemStore } from '@stores'
import { getAdvanceCDNResult } from '../utils'

/** 头像加速的提示由当前有效的请求显示 */
export async function checkAdvance() {
  if (!systemStore.advance) return { allowed: false, message: '此为高级用户功能' }

  return getAdvanceCDNResult('你是老打赏用户或特殊关照用户，允许开启')
}
