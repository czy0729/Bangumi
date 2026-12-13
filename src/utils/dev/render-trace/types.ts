/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:04:46
 *
 * render 调试类型
 */

/** 本次 render 的触发原因 */
export type RenderKind = 'mount' | 'props' | 'parent'

/** 组件实例的上一次 render 快照 */
export type Snapshot = {
  count: number
  time: number
  props: unknown
}

/** 对象类 props 的快照, 供控制台展开查看 */
export type PropDetail = {
  path: string
  before: string
  after: string
}

/** 采集层级: 路由页面 / 普通组件 */
export type RenderLayer = 'page' | 'component'

/** 一条 render 记录 */
export type RenderRecord = {
  key: string

  /** 页面或组件, 编译期按文件路径判定 */
  layer: RenderLayer

  /** 组件实例序号, 同一 key 内自增; 手动 rt 固定 0 */
  instance: number

  /** App 会话标识, 重载后变化, 前端据此只展示最近一次会话 */
  session: number

  /** 渲染路径 (key.ident 或 key#instance), 子组件的 parent 指向它 */
  path: string

  /** 条目标识 (如 subjectId:51177), 从 props 推导, 取不到时为空 */
  ident?: string
  src: string
  parent: string

  /** 父组件源码位置, 用于定位 prop 的提供方 */
  parentSrc?: string

  /** 父级链路 (由近及远, 最多 6 级), 形如 'A#1 > B#2' */
  chain?: string

  /** children 引用是否变化: 列表类容器每帧重建 cells 时置位, 用于解释「props 同值仍重渲染」 */
  childrenRebuilt?: boolean

  /** 最近业务父级路径 (src/screens/ 下), 跳过 Button / Touchable 等通用壳 */
  owner?: string

  /** 最近业务父级源码位置 */
  ownerSrc?: string
  count: number
  gap: number
  kind: RenderKind
  changes: string
  detail?: PropDetail[]
}

/** 一条面板下发的设置命令 */
export type SettingsCommand = {
  id: number
  group: string
  key: string
  value: unknown
}

/** 命令执行结果, 回执给面板 */
export type SettingsAckResult = {
  id: number
  ok: boolean
  error?: string
}
