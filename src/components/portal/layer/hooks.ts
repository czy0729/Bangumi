/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:45:08
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:45:08
 */
import { useSyncExternalStore } from 'react'

import type { PortalStore } from '../types'

/** 订阅排序后的 key 列表, 只有增删/排序变化才重渲染 */
export const usePortalKeys = (manager: PortalStore): readonly number[] =>
  useSyncExternalStore(manager.subscribeKeys, manager.getKeys, manager.getKeys)
