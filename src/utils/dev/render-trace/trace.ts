/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 00:27:27
 *
 * render 采集: useRenderTrace (组件) / rt (手动) / rtProvide (父链)
 */
import { createElement, useContext, useLayoutEffect, useRef } from 'react'
import { DEV } from '@src/config'
import { ensureCacheLimit } from '../../cache'
import { push } from './batch'
import { isChainKey, isWatched, RENDER_TRACE } from './config'
import { RenderTraceContext, RenderTraceMutedContext } from './context'
import { diffProps, mountProps } from './diff'
import { getSession } from './ds'

import type { ReactNode } from 'react'
import type { PropDetail, RenderKind, RenderLayer, RenderRecord, Snapshot } from './types'

/** 组件在渲染树中的路径, 由 Babel 注入后传给 rtProvide */
export type RenderChain = {
  path: string

  /** 是否向子树提供父链 */
  chain: boolean
}

const NULL_CHAIN: RenderChain = { path: '', chain: false }

/** 本次 App 会话标识, 跨热更新不变, 重载后重新生成 */
const SESSION = getSession()

/** 手动埋点的快照, 按 key 记录 */
const manual = new Map<string, Snapshot>()

/** 同一 key 的实例序号, 挂载时分配, 进程内不复用 */
const instanceSeq = new Map<string, number>()

function nextInstance(key: string) {
  const next = (instanceSeq.get(key) || 0) + 1
  instanceSeq.set(key, next)

  return next
}

/** 稳定标识字段; index 只作兜底, 避免列表项按序号分组 */
const IDENT_FIELDS = ['subjectId', 'itemId', 'userId', 'groupId', 'topicId', 'blogId', 'id']
const FALLBACK_IDENT_FIELDS = ['index']

function pickIdent(record: Record<string, unknown>, fields: string[] = IDENT_FIELDS) {
  for (const field of fields) {
    const value = record[field]
    if (typeof value !== 'string' && typeof value !== 'number') continue

    // 点会参与树的分段, 转成下划线保持分组层级稳定
    const text = String(value).replace(/\./g, '_').slice(0, 32)
    if (text) return `${field}:${text}`
  }

  return ''
}

/** 从 props 推导条目标识, 优先稳定 id, 再取 props.item 内的 id, 最后才用 index */
function deriveIdent(props: unknown) {
  if (!props || typeof props !== 'object') return ''

  const record = props as Record<string, unknown>
  const { item } = record
  const nested =
    item && typeof item === 'object' && !Array.isArray(item)
      ? pickIdent(item as Record<string, unknown>)
      : ''

  return pickIdent(record) || nested || pickIdent(record, FALLBACK_IDENT_FIELDS)
}

/** 渲染路径: 有条目标识按条目聚合, 否则按实例序号 */
function buildPath(key: string, ident: string, instance: number) {
  if (ident) return `${key}.${ident}`

  return instance ? `${key}#${instance}` : key
}

/** path → 源码位置, 供子组件反查父组件的定位 */
const srcByPath = new Map<string, string>()

/** path → 父 path, 用于拼父级链路 */
const parentByPath = new Map<string, string>()

const PATH_CACHE_MAX = 500

/** 登记本次渲染路径的定位信息, 父组件先于子组件登记, 子组件渲染时可直接反查 */
function registerPath(path: string, src: string, parent: string) {
  if (!path) return

  if (src) {
    srcByPath.set(path, src)
    ensureCacheLimit(srcByPath, PATH_CACHE_MAX)
  }

  if (parent) {
    parentByPath.set(path, parent)
    ensureCacheLimit(parentByPath, PATH_CACHE_MAX)
  }
}

/** 父级链路: 由近及远最多 6 级 */
function buildChain(parent: string) {
  if (!parent) return ''

  const chain = [parent]
  let cursor = parent
  for (let index = 0; index < 5; index += 1) {
    const next = parentByPath.get(cursor)
    if (!next) break

    chain.push(next)
    cursor = next
  }

  return chain.join(' > ')
}

/**
 * 最近业务父级: 沿祖先链找第一个 src/screens/ 下的组件
 *
 * Button / Touchable 这类通用壳的父级定位对排查没有帮助, 直接给出真正调用它的页面组件
 */
function resolveOwner(parent: string) {
  let cursor = parent
  for (let depth = 0; depth < 8 && cursor; depth += 1) {
    const src = srcByPath.get(cursor) || ''
    if (src.startsWith('src/screens/')) return { owner: cursor, ownerSrc: src }

    cursor = parentByPath.get(cursor) || ''
  }

  return { owner: '', ownerSrc: '' }
}

function collect(
  key: string,
  layer: RenderLayer,
  instance: number,
  ident: string,
  path: string,
  props: unknown,
  src: string,
  parent: string,
  prev: Snapshot | null
): { snapshot: Snapshot; record: RenderRecord | null } {
  const time = Date.now()
  const gap = prev ? time - prev.time : 0
  const watched = isWatched(key, { src, layer })

  let changes = ''
  let detail: PropDetail[] = []
  const parentSrc = parent ? srcByPath.get(parent) || '' : ''
  const chain = buildChain(parent)
  const { owner, ownerSrc } = parent ? resolveOwner(parent) : { owner: '', ownerSrc: '' }
  if (watched) {
    const result = prev ? diffProps(prev.props, props, path) : mountProps(props)
    changes = result.text
    detail = result.details
  }

  const kind: RenderKind = !prev ? 'mount' : changes ? 'props' : 'parent'
  const childrenRebuilt =
    !!prev &&
    !Object.is(
      (prev.props as { children?: unknown } | null)?.children,
      (props as { children?: unknown } | null)?.children
    )
  const snapshot: Snapshot = { count: (prev ? prev.count : 0) + 1, time, props }

  if (!watched) return { snapshot, record: null }
  // 只看 props 变化时保留有内容的挂载
  if (RENDER_TRACE.onlyChanged && (kind === 'parent' || !changes)) return { snapshot, record: null }

  return {
    snapshot,
    record: {
      key,
      layer,
      instance,
      session: SESSION,
      path,
      ...(ident ? { ident } : {}),
      src: src || '',
      parent: parent || '',
      ...(parentSrc ? { parentSrc } : {}),
      ...(chain ? { chain } : {}),
      ...(owner ? { owner } : {}),
      ...(ownerSrc ? { ownerSrc } : {}),
      ...(childrenRebuilt ? { childrenRebuilt } : {}),
      count: snapshot.count,
      gap,
      kind,
      changes,
      ...(detail.length ? { detail } : {})
    }
  }
}

/** 组件首行调用 (Babel 注入), 返回当前组件的渲染路径 */
export function useRenderTrace(
  key: string,
  props?: unknown,
  src?: string,
  layer: RenderLayer = 'component'
): RenderChain {
  const parent = useContext(RenderTraceContext)
  const muted = useContext(RenderTraceMutedContext)
  const ref = useRef<Snapshot | null>(null)
  const instanceRef = useRef(0)

  /** 本次渲染产生的记录, 提交后再上报 */
  const pendingRef = useRef<RenderRecord | null>(null)

  // 被丢弃的渲染 (Suspense 重试 / StrictMode 双渲染) 不会 commit, 也就不会上报
  useLayoutEffect(() => {
    if (!DEV) return

    const record = pendingRef.current
    if (!record) return

    pendingRef.current = null
    push(record)
  })

  if (!DEV || muted) return NULL_CHAIN

  if (!instanceRef.current) instanceRef.current = nextInstance(key)

  const ident = deriveIdent(props)
  const path = buildPath(key, ident, instanceRef.current)
  registerPath(path, src || '', parent)
  const { snapshot, record } = collect(
    key,
    layer,
    instanceRef.current,
    ident,
    path,
    props,
    src || '',
    parent,
    ref.current
  )
  ref.current = snapshot
  pendingRef.current = record

  return { path, chain: isChainKey(key, { src, layer }) }
}

/** 静默子树: 被 @rt-ignore-file 标记的组件用其包裹返回值, 子树内不再采集 */
export function rtMute(node: ReactNode): ReactNode {
  if (!DEV) return node

  return createElement(RenderTraceMutedContext.Provider, { value: true }, node)
}

/** 手动埋点, 供类组件 render 首行等 hook 不可用场景 */
export function rt(
  key: string,
  props?: unknown,
  src: string = '',
  layer: RenderLayer = 'component'
) {
  if (!DEV) return

  const ident = deriveIdent(props)
  const path = buildPath(key, ident, 0)
  const { snapshot, record } = collect(
    key,
    layer,
    0,
    ident,
    path,
    props,
    src,
    '',
    manual.get(key) || null
  )
  manual.set(key, snapshot)
  if (record) push(record)
}

/** 包裹组件返回值, 向子树传递当前组件的渲染路径 */
export function rtProvide(trace: RenderChain | null, node: ReactNode): ReactNode {
  if (!trace || !trace.chain) return node

  return createElement(RenderTraceContext.Provider, { value: trace.path }, node)
}
