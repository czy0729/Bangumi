/*
 * @Author: czy0729
 * @Date: 2025-06-19 05:11:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:59:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  level: { color: _.isDark ? '#f3bdaf' : '#91465a', fontVariant: ['tabular-nums'] }
}))
