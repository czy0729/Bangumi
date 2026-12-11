/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08
 *
 * props 浅比较与变化描述
 */
import { deepEqual } from '@utils/thirdParty/compare'

import type { PropDetail } from './types'

const MAX_CHANGES = 6
const MAX_DEPTH = 2
const MAX_KEYS = 40
const MAX_LENGTH = 48

/** 挂载时行内只展示前几个 props */
const MOUNT_KEYS = 4

/** 快照限制, 避免上报体积过大 */
const MAX_DETAILS = 2
const MAX_SNAPSHOT_LENGTH = 1800
const SNAPSHOT_DEPTH = 3
const SNAPSHOT_KEYS = 30
const SNAPSHOT_ITEMS = 15

/** children 每次都是新元素, 不参与比较 */
const IGNORE_KEYS = new Set(['children'])

function truncate(value: string) {
  return value.length > MAX_LENGTH ? `${value.slice(0, MAX_LENGTH)}…` : value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !(value as { $$typeof?: symbol }).$$typeof
  )
}

/** 叶子值转为单行描述 */
export function formatValue(value: unknown): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'

  const type = typeof value
  if (type === 'string') return truncate(`"${String(value)}"`)
  if (type === 'number' || type === 'boolean' || type === 'bigint') return String(value)
  if (type === 'function') return `ƒ${(value as { name?: string }).name || ''}`
  if (type === 'symbol') return String(value)
  if (Array.isArray(value)) return `[${value.length}]`

  const item = value as { $$typeof?: symbol; length?: number; constructor?: { name?: string } }
  if (item.$$typeof) return 'Element'
  if (value instanceof Date) return value.toISOString()
  if (typeof item.length === 'number') {
    return `${(item.constructor && item.constructor.name) || 'List'}(${item.length})`
  }

  return '{…}'
}

/** 值转为可 JSON 序列化的浅快照 */
function toSnapshot(value: unknown, depth: number): unknown {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'function') return `[Function ${(value as { name?: string }).name || ''}]`
    if (typeof value === 'string' && value.length > 120) return `${value.slice(0, 120)}…`

    return value
  }

  if ((value as { $$typeof?: symbol }).$$typeof) return '[Element]'
  if (depth >= SNAPSHOT_DEPTH) return Array.isArray(value) ? '[Array]' : '[Object]'
  if (Array.isArray(value)) return value.slice(0, SNAPSHOT_ITEMS).map(item => toSnapshot(item, depth + 1))

  const result: Record<string, unknown> = {}
  Object.keys(value)
    .slice(0, SNAPSHOT_KEYS)
    .forEach(key => {
      result[key] = toSnapshot((value as Record<string, unknown>)[key], depth + 1)
    })

  return result
}

function snapshotText(value: unknown) {
  try {
    const text = JSON.stringify(toSnapshot(value, 0))
    if (!text) return ''

    return text.length > MAX_SNAPSHOT_LENGTH ? `${text.slice(0, MAX_SNAPSHOT_LENGTH)}…` : text
  } catch {
    return ''
  }
}

/** 记录重建类字段的快照, 供控制台展开 */
function pushDetail(details: PropDetail[], path: string, before: unknown, after: unknown) {
  if (details.length >= MAX_DETAILS) return

  const beforeText = snapshotText(before)
  const afterText = snapshotText(after)
  if (!beforeText || !afterText) return

  details.push({ path, before: beforeText, after: afterText })
}

/** 展开一层对象字段, 输出 a.b: 1 → 2 */
function collectChanges(
  path: string,
  before: unknown,
  after: unknown,
  out: string[],
  details: PropDetail[],
  depth: number
) {
  if (out.length >= MAX_CHANGES) return

  // 内联函数/新建数组是常见渲染原因, 单独标注
  if (typeof before === 'function' && typeof after === 'function') {
    out.push(`${path}: 函数重建`)
    return
  }

  if (Array.isArray(before) && Array.isArray(after)) {
    const sameLength = before.length === after.length
    const rebuilt = sameLength && before.every((item, index) => Object.is(item, after[index]))

    if (rebuilt) {
      out.push(`${path}: 新数组（值相同）`)
      pushDetail(details, path, before, after)
      return
    }

    // 长度不变但元素引用变了: 值相同说明只是重建, 值不同要给出快照才能看出内容
    if (sameLength && deepEqual(before, after)) {
      out.push(`${path}: 新数组（元素重建, 值相同）`)
    } else {
      out.push(`${path}: [${before.length}] → [${after.length}]`)
    }

    pushDetail(details, path, before, after)
    return
  }

  if (depth < MAX_DEPTH && isRecord(before) && isRecord(after)) {
    const allKeys = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    const keys = allKeys.slice(0, MAX_KEYS)
    let found = 0

    keys.forEach(key => {
      if (Object.is(before[key], after[key])) return

      found += 1
      collectChanges(`${path}.${key}`, before[key], after[key], out, details, depth + 1)
    })

    if (!found) {
      // 键数超出对比范围时不能断言值相同
      const truncated = allKeys.length > MAX_KEYS
      out.push(`${path}: 新引用${truncated ? '（未完全比较）' : '（值相同）'}`)
      pushDetail(details, path, before, after)
    }
    return
  }

  out.push(`${path}: ${formatValue(before)} → ${formatValue(after)}`)
}

/** 挂载时的 props 摘要与快照 */
export function mountProps(props: unknown): { text: string; details: PropDetail[] } {
  if (!isRecord(props)) return { text: '', details: [] }

  const keys = Object.keys(props)
    .filter(key => !IGNORE_KEYS.has(key))
    .slice(0, MOUNT_KEYS)
  if (!keys.length) return { text: '', details: [] }

  const entries = keys.map(key => `${key}: ${formatValue(props[key])}`)
  const after = snapshotText(props)

  return {
    text: `mount{${entries.join(', ')}}`,
    details: after ? [{ path: 'props', before: '', after }] : []
  }
}

/** 比较两次 props, 返回变化描述与可展开的快照 */
export function diffProps(prev: unknown, next: unknown): {
  text: string
  details: PropDetail[]
} {
  if (!isRecord(prev) || !isRecord(next)) return { text: '', details: [] }

  const keys = new Set([...Object.keys(prev), ...Object.keys(next)])
  const changes: string[] = []
  const details: PropDetail[] = []

  keys.forEach(key => {
    if (IGNORE_KEYS.has(key)) return

    const before = prev[key]
    const after = next[key]
    if (Object.is(before, after)) return

    collectChanges(key, before, after, changes, details, 0)
  })

  if (!changes.length) return { text: '', details }

  const visible = changes.slice(0, MAX_CHANGES)
  if (changes.length > MAX_CHANGES) visible.push(`+${changes.length - MAX_CHANGES}`)

  return { text: `props{${visible.join(', ')}}`, details }
}
