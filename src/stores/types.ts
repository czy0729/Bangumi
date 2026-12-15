/*
 * @Author: czy0729
 * @Date: 2026-09-22 09:12:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-22 09:12:00
 */
import type { Navigation, Override } from '@types'

/** 页面状态机上下文 */
export type Context<T> = {
  /** 页面唯一标识 */
  id: string

  /** 当前页面状态机实例 */
  $: T & {
    params?: unknown
  }

  /** 当前页面导航对象 */
  navigation: Navigation
}

/** useStore 返回的状态机上下文 */
export type StoreContextValue<T> = Override<
  T,
  {
    /** 页面唯一标识 */
    id: string

    /** 当前页面状态机实例 */
    $: T extends { $?: infer S } ? S : never

    /** 当前页面导航对象 */
    navigation: T extends { navigation?: infer N } ? N : never
  }
>
