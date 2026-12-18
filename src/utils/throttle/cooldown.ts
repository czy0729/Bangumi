/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 时间窗冷却: 按 key 记录最近一次打点时间, 支持内存 / 本地存储两种载体
 */
import { getStorage, removeStorage, setStorage } from '../storage'
import { getTimestamp } from '../thirdParty/date'

/** 冷却窗策略 */
export type CooldownPolicy = {
  /** 冷却时长 (秒) */
  readonly ttl: number

  /** 是否写入本地存储跨启动生效, 默认 false */
  readonly persist?: boolean
}

/** 时间窗冷却句柄 */
export type Cooldown = {
  /** 策略标识 */
  readonly name: string

  /** 是否仍在冷却期 */
  cooling(key?: string | number): Promise<boolean>

  /** 记录最近一次打点时间并开始冷却, 可指定时间戳 */
  mark(key?: string | number, timestamp?: number): Promise<void>
}

function normalizeKey(key?: string | number) {
  return key === undefined ? '' : String(key)
}

function buildStorageKey(name: string, key: string) {
  return key ? `throttle|${name}|${key}` : `throttle|${name}`
}

/**
 * 创建冷却窗
 *
 * @param name 策略标识, 持久化存储键由它派生
 * @param policy 冷却策略
 */
export function createCooldown(name: string, policy: CooldownPolicy): Cooldown {
  const { ttl, persist = false } = policy
  const memory = new Map<string, number>()
  const loading = new Map<string, Promise<number>>()

  const read = async (key: string) => {
    if (memory.has(key)) return memory.get(key) as number
    if (!persist) return 0

    const pending = loading.get(key)
    if (pending) return pending

    const task = getStorage<number>(buildStorageKey(name, key))
      .then(value => {
        // 读取期间可能已经 mark, 内存中的新值优先
        if (memory.has(key)) return memory.get(key) as number

        const timestamp = Number(value) || 0
        memory.set(key, timestamp)
        return timestamp
      })
      .catch(() => memory.get(key) || 0)
      .finally(() => {
        loading.delete(key)
      })
    loading.set(key, task)

    return task
  }

  const cooling = async (key?: string | number) => {
    if (ttl <= 0) return false

    const target = normalizeKey(key)
    const timestamp = await read(target)
    if (!timestamp) return false

    const expired = getTimestamp() - timestamp >= ttl
    if (expired) {
      const current = memory.get(target)
      if (current !== timestamp) {
        return !!current && getTimestamp() - current < ttl
      }

      memory.set(target, 0)
      if (persist) {
        try {
          await removeStorage(buildStorageKey(name, target))
        } catch {}
      }
      return false
    }

    return true
  }

  const mark = async (key?: string | number, timestamp: number = getTimestamp()) => {
    const target = normalizeKey(key)
    memory.set(target, timestamp)
    if (persist) await setStorage(buildStorageKey(name, target), timestamp)
  }

  return {
    name,
    cooling,
    mark
  }
}
