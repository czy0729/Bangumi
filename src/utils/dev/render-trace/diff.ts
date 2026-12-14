/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 04:08:22
 *
 * props 浅比较与变化描述
 */
import { deepEqual } from '@utils/thirdParty/compare'
import { ensureCacheLimit } from '../../cache'

import type { PropDetail } from './types'

/** 单条记录最多输出的变化段数, 超出部分只留一个计数标记 */
const MAX_CHANGES = 120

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

/** prop 变化次数, 用于区分「每次都变」与「偶发重建」 */
const changeSeq = new Map<string, number>()

const CHANGE_SEQ_MAX = 500

function bumpChangeSeq(id: string) {
  const next = (changeSeq.get(id) || 0) + 1
  changeSeq.set(id, next)
  ensureCacheLimit(changeSeq, CHANGE_SEQ_MAX)

  return next
}

function isElement(value: unknown) {
  return !!value && typeof value === 'object' && !!(value as { $$typeof?: symbol }).$$typeof
}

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
  if (Array.isArray(value))
    return value.slice(0, SNAPSHOT_ITEMS).map(item => toSnapshot(item, depth + 1))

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
  depth: number,
  rootKey: string
) {
  const count = bumpChangeSeq(`${rootKey}|${path}`)
  const suffix = count > 1 ? ` ×${count}` : ''

  // 内联函数/新建元素是常见渲染原因, 单独标注来源与累计次数
  if (typeof before === 'function' && typeof after === 'function') {
    // 函数 name 与 prop 同名说明它来自字面量属性或局部变量, 不是跨渲染复用的具名引用
    const name = (before as { name?: string }).name || ''
    if (!name) {
      out.push(`${path}: 匿名函数重建${suffix}`)
    } else if (name === path) {
      out.push(`${path}: 内联函数（prop 同名, 每次渲染新建）${suffix}`)
    } else {
      out.push(`${path}: 具名引用 ƒ${name}${suffix}`)
    }
    return
  }

  if (isElement(before) && isElement(after)) {
    out.push(`${path}: 新元素（父级或 getter 新建）${suffix}`)
    return
  }

  if (Array.isArray(before) && Array.isArray(after)) {
    const sameLength = before.length === after.length
    const rebuilt = sameLength && before.every((item, index) => Object.is(item, after[index]))

    if (rebuilt) {
      out.push(`${path}: 新数组（值相同，父级或 getter 新建）${suffix}`)
      pushDetail(details, path, before, after)
      return
    }

    // 长度不变但元素引用变了: 值相同说明只是重建, 值不同要给出快照才能看出内容
    if (sameLength && deepEqual(before, after)) {
      // 元素也是新对象, 说明父级每次都重新构造了一遍元素, 比单纯新数组更值得改
      const rebuiltItems =
        before.length > 0 &&
        before.every((item, index) => {
          const next = after[index] as unknown
          if (Object.is(item, next)) return false

          return (
            typeof item === 'object' && item !== null && typeof next === 'object' && next !== null
          )
        })

      out.push(`${path}: 新数组（值相同，${rebuiltItems ? '元素也新建' : '元素重建'}）${suffix}`)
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
      collectChanges(`${path}.${key}`, before[key], after[key], out, details, depth + 1, rootKey)
    })

    if (!found) {
      // 键数超出对比范围时不能断言值相同
      const truncated = allKeys.length > MAX_KEYS
      if (truncated) {
        out.push(`${path}: 新引用（未完全比较）`)
      } else {
        out.push(`${path}: 新引用（值相同，父级或 getter 新建）${suffix}`)
      }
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

/**
 * 比较两次 props, 返回变化描述与可展开的快照
 *
 * @param rootKey 实例渲染路径, 用作 ×N 计数的归属, 传组件 key 会让同 key 的多个实例共用计数
 */
export function diffProps(
  prev: unknown,
  next: unknown,
  rootKey: string = ''
): {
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

    collectChanges(key, before, after, changes, details, 0, rootKey)
  })

  if (!changes.length) return { text: '', details }

  // 嵌套对象逐层展开后段数不可控, 超过上限只保留计数标记, 兜住上报体积
  if (changes.length > MAX_CHANGES) {
    const rest = changes.length - MAX_CHANGES
    changes.length = MAX_CHANGES
    changes.push(`…+${rest}`)
  }

  return { text: `props{${changes.join(', ')}}`, details }
}
