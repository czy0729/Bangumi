/*
 * @Author: czy0729
 * @Date: 2024-11-20 12:04:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 19:00:00
 */
import type { EventType, MonoId, Navigation, ViewStyle } from '@types'

export type Ctx = {
  $: any
  navigation: Navigation
}

/**
 * 列表项 props
 *  - 路由相关字段由 Item 消费
 *  - 其余展示字段与事件透传给 Detail / Control
 */
export type Props = {
  id?: MonoId
  monoId?: MonoId

  /** 项类型, 'auction' / 'valhall' 优先取 monoId */
  type?: string

  /** 有值代表是 ICO 项 (结束时间) */
  end?: string
  event?: EventType
  withoutFeedback?: boolean

  /** 路由复写目标, 覆盖列表默认的 go */
  go?: string

  /** 列表序号 */
  index?: number
  style?: ViewStyle

  /** Icon 展示字段 */
  name?: string
  icon?: string

  /** Title / Detail / Auction 的展示字段与事件 */
  [key: string]: any
}
