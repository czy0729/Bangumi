/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 人物/单行本联想搜索 Hook
 */
import { useEffect, useState } from 'react'
import { ensureCacheLimit } from '@utils'
import { decode } from '@utils/thirdParty/protobuf'
import { cache, MAX_LEN, MEMO_MONO } from '../ds'
import { normalizeSearch } from '../utils'

import type { JSONMono } from '@assets/json/types'

/**
 * 人物/单行本联想搜索 Hook
 * @param value 搜索关键字
 * @param enabled 是否启用匹配（非人物分类时跳过匹配）
 */
export function useMonoResult(value: string, enabled: boolean) {
  const [result, setResult] = useState<JSONMono>([])

  useEffect(() => {
    if (!enabled) return

    if (value.length < 1) {
      setResult([])
      return
    }

    const q = normalizeSearch(value)
    if (!q) {
      setResult([])
      return
    }

    if (MEMO_MONO.has(q)) {
      setResult(MEMO_MONO.get(q))
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        if (!cache.mono.length) {
          const raw = await decode('mono')
          if (cancelled) return
          cache.mono = raw.map(item => ({
            ...item,
            norm: normalizeSearch(item.n)
          }))
        }

        const list: JSONMono = []

        for (const item of cache.mono) {
          if (list.length >= MAX_LEN) break
          if (item.norm.includes(q)) list.push(item)
        }

        if (cancelled) return
        ensureCacheLimit(MEMO_MONO, 50)
        MEMO_MONO.set(q, list)
        setResult(list)
      } catch {}
    })()

    return () => {
      cancelled = true
    }
  }, [value, enabled])

  return result
}
