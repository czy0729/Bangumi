/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 *
 * ICO 详情纯计算工具
 */
import { getTinygrailEndTime } from '@utils/app/tinygrail'

const MAX_AMOUNT_DIGITS = 12

function pad2(value: number) {
  return value < 10 ? `0${value}` : String(value)
}

/** 过滤整数输入草稿并同步数值 (允许编辑期清空) */
export function parseAmountInput(text: string): { amountText: string; amount: number } {
  const amountText = text
    .replace(/[^\d]/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_AMOUNT_DIGITS)
  return {
    amountText,
    amount: amountText ? parseInt(amountText, 10) || 0 : 0
  }
}

/** 兑换率分母: max(发行价, 10) + 500000 / 预计发行量, 与网页脚本一致 */
function shareRate(total: number, issueAmount: number) {
  const price = Math.max((total - 500000) / issueAmount, 10)
  return price + 500000 / issueAmount
}

/** 进度百分比 (按脚本口径四舍五入, 不截断 100, 进度条内部自行钳制) */
export function progressPercent(value: number, target: number): number {
  if (target <= 0) return 0
  return Math.max(0, Math.round((value / target) * 100))
}

/** 预计获配股数 (向下取整, 发行价最低按 10 计算) */
export function estimateShares(amount: number, total: number, issueAmount: number): number {
  if (amount <= 0 || issueAmount <= 0) return 0
  return Math.floor(amount / shareRate(total, issueAmount))
}

/** 精确到秒的 ICO 结束倒计时 */
export function formatCountdown(end: string | undefined, now: number): string {
  const target = getTinygrailEndTime(end)
  if (!target) return '—'
  const diff = Math.floor((target - now) / 1000)
  if (diff <= 0) return '已结束'
  const days = Math.floor(diff / 86400)
  const hours = Math.floor((diff % 86400) / 3600)
  const minutes = Math.floor((diff % 3600) / 60)
  const seconds = diff % 60
  const clock = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
  return days > 0 ? `${days}天 ${clock}` : clock
}
