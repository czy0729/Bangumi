/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页列表快照存取: 队列刷新期间冻结列表数据, 刷新结束时统一清空
 */
import type { UserCollection } from '@stores/user/types'

/** 刷新期间的列表快照 */
const snapshots = new Map<string, UserCollection>()

/** 读取列表快照 */
export function getListSnapshot(key: string) {
  return snapshots.get(key)
}

/** 写入列表快照 */
export function setListSnapshot(key: string, data: UserCollection) {
  snapshots.set(key, data)
}

/** 清空列表快照 */
export function clearListSnapshots() {
  snapshots.clear()
}
