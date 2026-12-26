/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:10:00
 *
 * 资金日志列表常量
 */
import { ROW_LINE_MIN_HEIGHT, SPACE } from '@tinygrail/ui'

/** 每次渲染条数 */
export const LIMIT = 50

/** 估算行高 (上下内边距 + 首行 / 次行最小行高) */
export const ITEM_ESTIMATE_HEIGHT = ROW_LINE_MIN_HEIGHT * 2 + SPACE.row * 2
