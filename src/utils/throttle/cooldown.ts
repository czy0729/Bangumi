/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:20:11
 *
 * 时间窗冷却: 按 key 记录最近一次打点时间, 支持内存 / 本地存储两种载体
 */
import { getAllKeys, getStorage, removeStorage, setStorage } from '../storage'
import { getTimestamp } from '../thirdParty/date'
import { emitThrottle } from './events'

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

type ReadResult = {
  timestamp: number
  source: 'memory' | 'storage' | 'none'
}

function normalizeKey(key?: string | number) {
  return key === undefined ? '' : String(key)
}

function buildStorageKey(name: string, key: string) {
  return key ? `throttle|${name}|${key}` : `throttle|${name}`
}

/** 清理该策略下已过期的持久化键, 内存已有冷却新值时不清理 */
async function sweepExpiredKeys(name: string, ttl: number, memory: Map<string, number>) {
  try {
    const base = `throttle|${name}`
    const keys = (await getAllKeys()).filter(key => key === base || key.startsWith(`${base}|`))
    if (!keys.length) return

    const now = getTimestamp()
    await Promise.all(
      keys.map(async key => {
        const target = key === base ? '' : key.slice(base.length + 1)
        const timestamp = Number(await getStorage<number>(key)) || 0
        if (timestamp && now - timestamp < ttl) return
        const current = memory.get(target)
        if (current && now - current < ttl) return
        await removeStorage(key)
      })
    )
  } catch {}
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
  const loading = new Map<string, Promise<ReadResult>>()
  if (persist && ttl > 0) void sweepExpiredKeys(name, ttl, memory)

  const read = async (key: string): Promise<ReadResult> => {
    if (memory.has(key)) return { timestamp: memory.get(key) as number, source: 'memory' }
    if (!persist) return { timestamp: 0, source: 'none' }

    const pending = loading.get(key)
    if (pending) return pending

    const task = getStorage<number>(buildStorageKey(name, key))
      .then((value): ReadResult => {
        // 读取期间可能已经 mark, 内存中的新值优先
        if (memory.has(key)) return { timestamp: memory.get(key) as number, source: 'memory' }

        const timestamp = Number(value) || 0
        memory.set(key, timestamp)
        return { timestamp, source: timestamp ? 'storage' : 'none' }
      })
      .catch(
        (): ReadResult => ({
          timestamp: memory.get(key) || 0,
          source: memory.has(key) ? 'memory' : 'none'
        })
      )
      .finally(() => {
        loading.delete(key)
      })
    loading.set(key, task)

    return task
  }

  const cooling = async (key?: string | number) => {
    const target = normalizeKey(key)
    const base = {
      kind: 'cooldown' as const,
      name,
      key: target,
      time: Date.now(),
      ttl,
      persist
    }

    if (ttl <= 0) {
      emitThrottle({
        ...base,
        verdict: 'allow',
        reason: 'disabled',
        markedAt: 0,
        remain: 0,
        expiredAgo: 0,
        source: 'none'
      })
      return false
    }

    const { timestamp, source } = await read(target)
    // 读取期间可能发生 mark 或长时间等待, 判定时间以读出后为准
    const now = getTimestamp()
    if (!timestamp) {
      emitThrottle({
        ...base,
        verdict: 'allow',
        reason: 'empty',
        markedAt: 0,
        remain: 0,
        expiredAgo: 0,
        source
      })
      return false
    }

    const elapsed = now - timestamp
    if (elapsed < ttl) {
      emitThrottle({
        ...base,
        verdict: 'block',
        reason: 'cooling',
        markedAt: timestamp,
        remain: ttl - elapsed,
        expiredAgo: 0,
        source
      })
      return true
    }

    const current = memory.get(target)
    if (current !== timestamp) {
      const currentTimestamp = current || 0
      const currentElapsed = now - currentTimestamp
      if (currentTimestamp && currentElapsed < ttl) {
        emitThrottle({
          ...base,
          verdict: 'block',
          reason: 'cooling',
          markedAt: currentTimestamp,
          remain: ttl - currentElapsed,
          expiredAgo: 0,
          source: 'memory'
        })
        return true
      }

      emitThrottle({
        ...base,
        verdict: 'allow',
        reason: currentTimestamp ? 'expired' : 'empty',
        markedAt: currentTimestamp || timestamp,
        remain: 0,
        expiredAgo: currentTimestamp ? Math.max(0, currentElapsed - ttl) : 0,
        source: 'memory'
      })
      return false
    }

    memory.set(target, 0)
    if (persist) {
      try {
        await removeStorage(buildStorageKey(name, target))
      } catch {}
    }

    emitThrottle({
      ...base,
      verdict: 'allow',
      reason: 'expired',
      markedAt: timestamp,
      remain: 0,
      expiredAgo: elapsed - ttl,
      source
    })
    return false
  }

  const mark = async (key?: string | number, timestamp: number = getTimestamp()) => {
    const target = normalizeKey(key)
    const previous = memory.get(target) || 0
    memory.set(target, timestamp)
    if (persist) await setStorage(buildStorageKey(name, target), timestamp)
    emitThrottle({
      kind: 'mark',
      name,
      key: target,
      time: Date.now(),
      timestamp,
      previous,
      ttl,
      persist
    })
  }

  return {
    name,
    cooling,
    mark
  }
}
