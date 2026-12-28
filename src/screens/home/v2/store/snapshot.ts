/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页列表快照存取: 队列刷新期间冻结列表数据, 刷新结束时统一清空
 */
import type { UserCollection } from '@stores/user/types'
import type { TabsLabel } from '../types'

/** 同一收藏批次下每个 Tab 只保留一份快照 */
const snapshots = new Map<TabsLabel, UserCollection>()
let batch = ''

export function getListSnapshot(key: string, title: TabsLabel) {
  if (batch !== key) {
    snapshots.clear()
    batch = key
  }
  return snapshots.get(title)
}

export function setListSnapshot(title: TabsLabel, data: UserCollection) {
  snapshots.set(title, data)
}

/** 清空列表快照 */
export function clearListSnapshots() {
  snapshots.clear()
  batch = ''
}
