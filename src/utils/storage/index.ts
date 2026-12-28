/*
 * @Author: czy0729
 * @Date: 2022-04-13 04:14:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 23:30:00
 *
 * 本地化
 *  - 写入本地动作会有合并逻辑和时间间隔，目的是避免短时间过度写入
 *  - 序列化不在调用方同步执行: setStorage 只登记引用, 小键在下一轮事件循环序列化落盘,
 *    大键 (记忆长度 >= LAZY_SET_STORAGE_SIZE) 由定时 flush 统一序列化 (间隔内多次保存合并为一次)
 */
import { AppState } from 'react-native'
import pLimit from '@utils/thirdParty/p-limit'
import { createLogger } from '@utils/dev'
import { WEB } from '@constants/device'
import { isTestEnv } from '../dev/env'
import { getItem, multiGet, removeItem, setItem } from './utils'
import {
  CACHE_MAP,
  LAZY_SET_STORAGE_INTERVAL,
  LAZY_SET_STORAGE_SIZE,
  PENDING_MAP,
  SIZE_MAP
} from './ds'

import type { TimerRef } from '@types'

const { err } = createLogger('@utils/storage', 'info')

/** 大小键共用一条写队列, 避免两条路径交错让旧值后写覆盖新值 */
const writeLimit = pLimit(1)

function writeStorage(key: string, data: string): Promise<void> {
  return writeLimit(() => setItem(key, data))
}

/** 小键写失败后转交 CACHE_MAP 等下一次 flush; 期间已有新值入队则丢弃这一份 */
function retryWrite(key: string, data: string) {
  if (!PENDING_MAP.has(key) && !CACHE_MAP.has(key)) CACHE_MAP.set(key, data)
}

let setStorageInterval: TimerRef
if (setStorageInterval) clearInterval(setStorageInterval)

let flushScheduled = false

export { getAllKeys } from './utils'

/** 读取数据 */
export async function getStorage<T = unknown>(key: string) {
  try {
    if (!key) return null

    const data = await getItem(key)
    return JSON.parse(data) as T | null
  } catch (error) {
    return null
  }
}

/**
 * 批量读取原始字符串, 与 keys 顺序一致
 *  - web 的 multiGet 只返回值数组 (IndexedDB 实现), 这里统一成按 key 取值
 */
export async function getStorageValues(keys: readonly string[]): Promise<(string | null)[]> {
  if (!keys.length) return []

  if (WEB) return Promise.all(keys.map(key => getItem(key)))

  const pairs = await multiGet(keys)
  return pairs.map(([, value]) => value)
}

/**
 * 保存数据到本地
 *  - 仅登记引用, 序列化延后: 避免在调用方 (fetch 回调、交互事件) 主线程同步 JSON.stringify 大状态
 *  - 同 key 短时间多次保存自动合并为最后一次
 *  - 序列化后大于 LAZY_SET_STORAGE_SIZE 的键由定时 flush 串行落盘
 *  - 注意: 延迟期间持有引用, 落盘的是 flush 时刻的最新数据
 * */
export async function setStorage(key: string, data: unknown) {
  if (!key) return

  // 新值入队即作废旧快照, 否则失败重试留下的旧值会在下次 flush 覆盖它
  CACHE_MAP.delete(key)
  PENDING_MAP.set(key, data)

  // 已知大键: 不单独调度, 引用交给定时 flush 统一序列化, 间隔内多次保存合并为一次
  if ((SIZE_MAP.get(key) ?? 0) >= LAZY_SET_STORAGE_SIZE) return

  scheduleFlush()
}

/** 删除数据, 与 setStorage 共用写队列并清理待写队列 */
export async function removeStorage(key: string) {
  if (!key) return

  CACHE_MAP.delete(key)
  PENDING_MAP.delete(key)
  SIZE_MAP.delete(key)
  await writeLimit(() => removeItem(key))
}

/** 尽快序列化小键并落盘 (脱离调用方关键路径); 大键转入延迟合并 */
function scheduleFlush() {
  if (flushScheduled) return

  flushScheduled = true
  setTimeout(() => {
    flushScheduled = false
    stringifyPending()
  }, 0)
}

/** 序列化待写数据: 小键立即落盘, 大键进 CACHE_MAP 等定时串行落盘 */
function stringifyPending() {
  if (!PENDING_MAP.size) return

  const entries = [...PENDING_MAP]
  PENDING_MAP.clear()

  entries.forEach(([key, data]) => {
    try {
      const _data = JSON.stringify(data)
      SIZE_MAP.set(key, _data.length)

      if (_data.length >= LAZY_SET_STORAGE_SIZE) {
        CACHE_MAP.set(key, _data)
        return
      }

      writeStorage(key, _data).catch(error => {
        err('setItem', key, error)
        retryWrite(key, _data)
      })
    } catch (error) {
      err('stringifyPending', 'serialize', key, error)
    }
  })
}

/**
 * flush: 序列化待写数据并将大值串行落盘
 *  - 定时器周期调用; 也可在退后台等时机手动调用补写
 * */
export async function flushPendingStorage() {
  stringifyPending()

  if (!CACHE_MAP.size) return

  const setItems: (() => Promise<void>)[] = []
  CACHE_MAP.forEach((value, key) => {
    setItems.push(async () => {
      try {
        await writeStorage(key, value)
        // flush 期间可能已有更新的值入队, 只删本次写出的这份
        if (CACHE_MAP.get(key) === value) CACHE_MAP.delete(key)
      } catch (error) {
        // 写失败保留在队列, 下一次 flush 重试
        err('setItem', key, error)
      }
    })
  })

  await Promise.all(setItems.map(fn => fn()))
}

if (!isTestEnv()) {
  setStorageInterval = setInterval(() => {
    flushPendingStorage()
  }, LAZY_SET_STORAGE_INTERVAL)
}

// 退后台/切后台时立即补写, 收窄延迟序列化与延迟落盘的丢写窗口
AppState?.addEventListener?.('change', state => {
  if (state !== 'active') flushPendingStorage()
})
