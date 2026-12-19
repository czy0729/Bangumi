/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 12:00:00
 *
 * render 调试配置与观察规则
 */
import { DEV, RENDER_TRACE_LOCAL } from '@src/config'

import type { RenderLayer } from './types'

export type RenderTraceConfig = {
  /** 观察开关 */
  enabled: boolean

  /** 观察目标, 命中任一即采集; 为空不采集, '*' 表示全部 */
  include: string[]

  /** 屏蔽目标, 优先于 include */
  exclude: string[]

  /** 只输出 props 有变化的 render */
  onlyChanged: boolean

  /** 树形输出 */
  tree: boolean

  /** 记录父链 (组件返回值多包一层 Provider) */
  chain: boolean

  /** 节流观测观察目标 (scope / 策略名), 跟随 enabled; 为空不采集, 缺省 ['*'] */
  throttle: string[]
}

/** 规则匹配上下文 */
export type TraceContext = {
  key: string

  /** src/.../file.tsx:行号 */
  src?: string

  /** 编译期按路径判定的层级, src 缺失时兜底 */
  layer?: RenderLayer
}

const DEFAULT_CONFIG: RenderTraceConfig = {
  enabled: false,
  include: [],
  exclude: [],
  onlyChanged: false,
  tree: true,
  chain: true,
  throttle: ['*']
}

/** 出现即视为显式配置, enabled 未声明时默认开启 */
const CONFIG_KEYS = ['include', 'exclude', 'onlyChanged', 'tree', 'chain']

function toRules(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value] : []
  if (Array.isArray(value)) {
    return value.filter(item => typeof item === 'string' && item.trim()) as string[]
  }

  return []
}

/** throttle 规则: false 关闭, true / 缺省观察全部, 支持 string / string[] */
function toThrottleRules(value: unknown): string[] | undefined {
  if (value === false) return []
  if (value === true) return ['*']
  if (typeof value === 'string') return value.trim() ? [value] : []
  if (Array.isArray(value)) {
    return value.filter(item => typeof item === 'string' && item.trim()) as string[]
  }

  return undefined
}

function normalize(local: Record<string, unknown>): Partial<RenderTraceConfig> {
  const result: Partial<RenderTraceConfig> = {
    include: toRules(local.include),
    exclude: toRules(local.exclude)
  }

  if (typeof local.enabled === 'boolean') result.enabled = local.enabled
  else if (CONFIG_KEYS.some(key => local[key] !== undefined)) result.enabled = true
  if (typeof local.onlyChanged === 'boolean') result.onlyChanged = local.onlyChanged
  if (typeof local.tree === 'boolean') result.tree = local.tree
  if (typeof local.chain === 'boolean') result.chain = local.chain
  const throttle = toThrottleRules(local.throttle)
  if (throttle) result.throttle = throttle

  return result
}

export const RENDER_TRACE: RenderTraceConfig = {
  ...DEFAULT_CONFIG,
  ...normalize(RENDER_TRACE_LOCAL)
}

type Matcher = (ctx: TraceContext) => boolean

const matchers = new Map<string, Matcher>()
const watched = new Map<string, boolean>()
const chains = new Map<string, boolean>()

let version = 0
let cachedVersion = -1

export function invalidateTrace() {
  version += 1
}

function escapeRegExp(text: string) {
  return text.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
}

/** 去掉空白与尾部 '.', 兼容 'Home.' 写法 */
function normalizeRule(rule: string) {
  return String(rule || '')
    .trim()
    .replace(/\.+$/, '')
}

/** src 去掉行号, 保留 src/... 相对路径 */
function normalizeSrc(src?: string) {
  return String(src || '')
    .trim()
    .replace(/^\.\//, '')
    .replace(/:\d+(?::\d+)?$/, '')
}

/** 以 src 推导层级, 与 Babel 的 deriveLayer 一致; src 缺失时用编译期 layer */
export function layerOf(ctx: TraceContext): RenderLayer {
  const src = normalizeSrc(ctx.src)
  if (src) {
    return src.startsWith('src/screens/') && !src.startsWith('src/screens/_/')
      ? 'page'
      : 'component'
  }

  return ctx.layer || 'component'
}

/** 通配转正则: '*' 单段, '**' 多段 */
function globToRegExp(pattern: string, separator: '.' | '/') {
  let source = ''
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index]
    if (char !== '*') {
      source += escapeRegExp(char)
      continue
    }

    if (pattern[index + 1] === '*') {
      source += '.*'
      index += 1
    } else {
      source += separator === '.' ? '[^.]+' : '[^/]+'
    }
  }

  return new RegExp(`^${source}$`)
}

/**
 * 观察规则
 *
 * - `A.b`            key 等于 A.b 或以 A.b. 开头
 * - `A.*` / `A.**`   单段 / 多段通配
 * - `src/screens/**` 按源文件路径, 也可写 `src:` 前缀
 * - `layer:page`     按 src 推导的层级
 * - `*`              全部
 */
function createMatcher(rule: string): Matcher {
  const text = normalizeRule(rule)
  if (!text) return () => false
  if (text === '*') return () => true

  if (text.startsWith('layer:')) {
    const target = text.slice(6).trim()
    if (target !== 'page' && target !== 'component') return () => false

    return ctx => layerOf(ctx) === target
  }

  const body = text.startsWith('src:') ? text.slice(4).trim() : text
  if (body === '*') return () => true
  if (body.startsWith('src/') || body.includes('/')) {
    if (!body.includes('*')) {
      return ctx => {
        const src = normalizeSrc(ctx.src)
        return !!src && (src === body || src.startsWith(`${body}/`))
      }
    }

    const regExp = globToRegExp(body, '/')
    return ctx => regExp.test(normalizeSrc(ctx.src))
  }

  if (!body.includes('*')) return ctx => ctx.key === body || ctx.key.startsWith(`${body}.`)

  const regExp = globToRegExp(body, '.')
  return ctx => regExp.test(ctx.key)
}

function getMatcher(rule: string) {
  let matcher = matchers.get(rule)
  if (!matcher) {
    matcher = createMatcher(rule)
    matchers.set(rule, matcher)
  }

  return matcher
}

/** 单条规则匹配, 供排查规则写法 */
export function matchRule(rule: string, ctx: TraceContext) {
  return getMatcher(rule)(ctx)
}

function cacheKeyOf(ctx: TraceContext) {
  return `${ctx.key}\u0000${ctx.src || ''}\u0000${ctx.layer || ''}`
}

function syncCache() {
  if (cachedVersion === version) return

  cachedVersion = version
  watched.clear()
  chains.clear()
}

/** 该记录是否需要采集与输出 */
export function isWatched(key: string, ctx?: Omit<TraceContext, 'key'>) {
  if (!DEV) return false

  syncCache()

  const full: TraceContext = { ...ctx, key }
  const cacheKey = cacheKeyOf(full)
  const hit = watched.get(cacheKey)
  if (hit !== undefined) return hit

  const { enabled, include, exclude } = RENDER_TRACE
  let result = enabled && include.length > 0
  if (result) result = !exclude.some(rule => getMatcher(rule)(full))
  if (result) result = include.some(rule => getMatcher(rule)(full))

  watched.set(cacheKey, result)
  return result
}

/** include 规则是否可能命中 key 的子树 */
function mayHaveWatchedChild(key: string, rule: string) {
  const text = normalizeRule(rule)
  if (!text) return false
  if (text === '*') return true
  if (text.startsWith('layer:')) return true

  const body = text.startsWith('src:') ? text.slice(4).trim() : text
  if (body.includes('/')) return true

  const wildcard = body.indexOf('*')
  if (wildcard < 0) return body === key || body.startsWith(`${key}.`)

  const prefix = body.slice(0, wildcard).replace(/\.+$/, '')
  return !prefix || key === prefix || key.startsWith(`${prefix}.`) || prefix.startsWith(`${key}.`)
}

/** 该 key 是否需要向子树提供父链, 命中观察范围即提供, 中间组件不包裹也能穿透 */
export function isChainKey(key: string, ctx?: Omit<TraceContext, 'key'>) {
  if (!DEV || !RENDER_TRACE.chain) return false

  syncCache()

  const full: TraceContext = { ...ctx, key }
  const cacheKey = cacheKeyOf(full)
  const hit = chains.get(cacheKey)
  if (hit !== undefined) return hit

  const result =
    isWatched(key, ctx) || RENDER_TRACE.include.some(rule => mayHaveWatchedChild(key, rule))
  chains.set(cacheKey, result)
  return result
}
