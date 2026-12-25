/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单条目指标计算
 */
import { calculateICO, calculateListingLevel, decimal, formatNumber, toFixed } from '@utils'
import { getTinygrailEndTime } from '@utils/app/tinygrail'

import type { IcoFacts, Props } from './types'

function pad2(value: number) {
  return value < 10 ? `0${value}` : String(value)
}

/** 精确到秒的 ICO 结束倒计时 */
export function formatCountdown(end: string | undefined, now: number) {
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

function progressPercent(value: number, target: number) {
  if (target <= 0) return 0
  return Math.max(0, Math.round((value / target) * 100))
}

export function icoFacts(props: Props): IcoFacts {
  const { level, next, price, amount, nextUser } = calculateICO(props)
  const total = Number(props.total) || 0
  const users = Number(props.users) || 0
  const fundGap = next - total
  const userGap = nextUser - users
  const hasUsers = props.users != null && Number.isFinite(Number(props.users))
  const hasFunds = props.total != null
  const hasInvested = Number.isFinite(Number(props.invested)) && Number(props.invested) > 0
  return {
    level,
    listingLevel: calculateListingLevel(amount),
    invested: hasInvested ? `₵${decimal(Number(props.invested))}` : '',
    raised: hasFunds ? `₵${decimal(total)}` : '—',
    users: hasUsers ? `${users} 人` : '—',
    highlight: hasUsers && userGap > 0 && userGap <= 2,
    price: hasFunds ? `₵${toFixed(Math.max(price, 10), 2)}` : '—',
    amount: formatNumber(amount, 0),
    fundTarget: `₵${decimal(next)}`,
    fundGap: !hasFunds ? '—' : fundGap > 0 ? `差 ₵${decimal(fundGap)}` : '资金已达标',
    fundPercent: progressPercent(total, next),
    userTarget: `${nextUser} 人`,
    userGap: !hasUsers ? '—' : userGap > 0 ? `差 ${userGap} 人` : '人数已达标',
    userPercent: progressPercent(users, nextUser)
  }
}

export function details(props: Props) {
  const { sa, starForces, marketValue } = props
  const values: string[] = []
  if (marketValue != null) values.push(`总值 ${decimal(marketValue)}`)
  if (sa) values.push(`献祭 ${decimal(sa)}`)
  if (starForces) values.push(`通天塔 ${decimal(starForces)}`)
  return values
}
