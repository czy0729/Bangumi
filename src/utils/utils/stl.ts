/*
 * @Author: czy0729
 * @Date: 2026-12-15 20:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 20:30:00
 *
 * 样式组合缓存, 减少组件重渲染时的 style 引用变化
 */

/** 样式组合缓存节点, 按引用序列逐层复用同一个数组 */
type StlCacheNode = {
  next: WeakMap<object, StlCacheNode>
  keyed?: Map<string, StlCacheNode>
  value?: unknown[]
}

const stlCacheRoot: StlCacheNode = { next: new WeakMap() }
const STL_KEYED_LIMIT = 512

/** 全为假值时返回的共享空数组, 避免每次新建引用触发重渲染; 冻结防止下游原地修改污染所有调用方 */
const EMPTY_STYLES: readonly never[] = Object.freeze<never[]>([])

/** 仅含原始值字段的纯对象按内容生成缓存键, 内联样式字面量也能复用组合 */
function getSimpleStyleKey(style: object): string | undefined {
  const proto = Object.getPrototypeOf(style) as object | null
  if (proto !== Object.prototype && proto !== null) return undefined

  const entries = Object.entries(style as Record<string, unknown>) as [string, unknown][]
  for (const [, value] of entries) {
    if (value === null) continue

    const type = typeof value
    if (type !== 'string' && type !== 'number' && type !== 'boolean' && type !== 'undefined') {
      return undefined
    }
  }

  entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  let key = ''
  for (const [name, value] of entries) {
    key += `${JSON.stringify(name)}:${value === undefined ? 'u' : JSON.stringify(value)};`
  }
  return key
}

/** 按引用序列取组合数组; 数组参数递归缓存, 元素引用不变则复用; 含非对象参数时直接返回新数组 */
function getStlCombo(styles: unknown[], contentAware: boolean = true) {
  let node = stlCacheRoot
  const combo: unknown[] = []
  for (const style of styles) {
    if (!style || typeof style !== 'object') return styles.slice()

    const key =
      Array.isArray(style) && style.length && style.every(item => item && typeof item === 'object')
        ? getStlCombo(style, false)
        : style
    combo.push(key)

    let next = node.next.get(key)
    if (!next && contentAware && key === style) {
      const contentKey = getSimpleStyleKey(style)
      if (contentKey !== undefined) {
        const keyed = node.keyed || (node.keyed = new Map<string, StlCacheNode>())
        next = keyed.get(contentKey)
        if (!next) {
          next = { next: new WeakMap() }
          if (keyed.size >= STL_KEYED_LIMIT) keyed.clear()
          keyed.set(contentKey, next)
        }
        node.next.set(style, next)
      }
    }
    if (!next) {
      next = { next: new WeakMap() }
      node.next.set(key, next)
    }

    node = next
  }

  if (!node.value) node.value = combo
  return node.value
}

/**
 * 若有后续样式返回数组否则返回第一参数 (用于防止组件重渲染)
 * 同一组样式引用重复组合时复用同一个数组, 顶层内联字面量按内容复用; 调用方不要修改返回值
 *
 * - 内容命中返回的是首个同内容字面量, 之后原地修改新字面量再传入仍会得到旧内容
 * - 内容表为强引用, 每个不同内容占一槽 (满 512 清空); 宽度这类连续变化的取值只有驻留成本
 */
export function stl<T extends readonly unknown[]>(...styles: T): T[number] | T[number][] {
  const filteredStyles = styles.filter(Boolean) as T[number][]
  if (filteredStyles.length === 1) return filteredStyles[0]
  if (!filteredStyles.length) return EMPTY_STYLES as unknown as T[number][]

  return getStlCombo(filteredStyles) as T[number][]
}
