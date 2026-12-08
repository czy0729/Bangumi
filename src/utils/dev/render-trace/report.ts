/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:04:41
 *
 * render 统计报告
 */
import { logger } from '../logger'
import { padDisplay } from '../utils'
import { getCollisions, getSources, getStats } from './batch'

/** render 次数排行 */
export function reportTop(limit: number = 12): void {
  const rows = [...getStats().entries()].sort((a, b) => b[1].count - a[1].count).slice(0, limit)
  if (!rows.length) {
    logger.purple('re-render', 'no render stats')
    return
  }

  const width = Math.min(Math.max(...rows.map(([key]) => key.length), 18), 52)
  const lines = rows.map(([key, stat], index) => {
    const rank = String(index + 1).padStart(2)
    return `${rank} ${padDisplay(key, width)} ${String(stat.count).padStart(5)}  ${stat.src}`
  })

  logger.purple('re-render', `\ntop ${rows.length}\n${lines.join('\n')}`)
}

/** 渲染过的组件 key 清单 */
export function reportDump() {
  const sources = getSources()
  const stats = getStats()
  const keys = [...sources.keys()].sort()

  if (!keys.length) {
    logger.purple('re-render', 'no render keys')
    return
  }

  const width = Math.min(Math.max(...keys.map(key => key.length), 18), 52)
  const lines = keys.map(key => {
    const count = String((stats.get(key) || { count: 0 }).count).padStart(5)
    return `${padDisplay(key, width)} ${count}  ${sources.get(key)}`
  })

  const collisions = getCollisions()
  const header = `keys ${keys.length}${
    collisions.length ? ` · conflicts ${collisions.length}` : ''
  }`
  const footer = collisions.length ? `\n${collisions.join('\n')}` : ''

  logger.purple('re-render', `\n${header}\n${lines.join('\n')}${footer}`)
}
