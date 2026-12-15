/*
 * @Author: czy0729
 * @Date: 2024-01-09 04:22:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 条目联想搜索 Hook
 */
import { useEffect, useRef, useState } from 'react'
import { desc, ensureCacheLimit } from '@utils'
import { logger } from '@utils/dev'
import {
  cache,
  COMPONENT,
  indexedStores,
  indexingStatus,
  indexMeta,
  MAX_LEN,
  MEMO,
  rawKeys,
  rawStores
} from '../ds'
import { buildIndexAsync, ensureRawLoaded, getStoreKey, normalizeSearch } from '../utils'

import type { SearchCat, SubjectId } from '@types'
import type { SubjectTitle } from '../types'

/**
 * 条目联想搜索 Hook
 * @param cat 搜索分类
 * @param value 搜索关键字
 * @param enabled 是否启用匹配（联想区不可见时跳过搜索匹配，索引构建不受影响）
 */
export function useResult(cat: SearchCat, value: string, enabled: boolean) {
  const [result, setResult] = useState<SubjectTitle[]>([])
  const [isReady, setIsReady] = useState(false)
  const substrings = useRef<Record<SubjectTitle, SubjectId>>({})

  // 初始化与分类切换：负责静态资源加载与异步索引构建
  // 注意: 只依赖 cat, 不依赖 enabled。索引构建是模块级单例的一次性后台工作,
  // 若随联想区显示状态 (showAdvance) 反复启停, 会误杀进行中的分片构建导致永久降级
  useEffect(() => {
    if (cat === 'mono_all') return

    let active = true
    const gen = ++cache.generation
    const key = getStoreKey(cat)

    // 切换分类时立即重置映射表，防止旧分类的数据污染新分类
    substrings.current = {}

    async function init() {
      await ensureRawLoaded(cat)
      if (!active) return

      // 若上次构建被新代际误杀 (状态卡 indexing 但索引未落地), 重置后重建, 避免永久降级
      if (indexingStatus[key] === 'indexing' && !indexMeta[key]) {
        logger.warn(COMPONENT, 'useResult', cat, '索引卡住，重置并重建')
        indexingStatus[key] = 'none'
      }

      if (indexingStatus[key] === 'none') {
        indexingStatus[key] = 'indexing'

        // 接收构建结果，若中途被新代际覆盖则返回 false
        const success = await buildIndexAsync(cat, gen)

        // 索引落地即同步状态，与组件是否仍挂载无关
        if (success) {
          indexingStatus[key] = 'done'
          if (active) setIsReady(true)
        }
      }
    }

    // 同步就绪判断: 索引落地即就绪 (indexingStatus 与 indexMeta 总是同步写入)
    setIsReady(!!indexMeta[key])
    init()

    return () => {
      active = false
    }
  }, [cat])

  // 执行搜索逻辑：根据索引就绪状态，选择高效率匹配或临时降级匹配
  useEffect(() => {
    if (!enabled) return

    if (cat === 'mono_all') {
      setResult([])
      return
    }

    if (value.length < 2) {
      setResult([])
      return
    }

    const q = normalizeSearch(value)
    if (!q) {
      setResult([])
      return
    }

    const key = getStoreKey(cat)
    const memoKey = `${cat}:${q}`
    const indexed = indexedStores[key] || {}
    const meta = indexMeta[key]
    const hasIndex = !!meta

    // 映射表随分类切换被清空, 命中缓存时也要恢复, 否则点击拿不到 subjectId
    substrings.current = hasIndex ? meta.idMap : rawStores[key] || {}

    if (MEMO.has(memoKey)) {
      setResult(MEMO.get(memoKey))
      return
    }

    if (hasIndex) {
      // 索引就绪：遍历预排序 key, 命中 MAX_LEN 即停, 避免每次按键全量排序
      const keys = meta.sortedKeys
      const list: SubjectTitle[] = []

      for (const k of keys) {
        if (list.length >= MAX_LEN) break
        if (indexed[k].norm.includes(q)) list.push(k)
      }
      list.sort((a, b) => desc(indexed[a].id, indexed[b].id))

      ensureCacheLimit(MEMO, 50)
      MEMO.set(memoKey, list)
      setResult(list)
    } else {
      // 降级模式：索引未就绪时执行低成本的基础文本包含检查
      const keys = rawKeys[key] || Object.keys(substrings.current)
      const list: SubjectTitle[] = []

      for (const k of keys) {
        if (list.length >= MAX_LEN) break
        if (k.toLocaleUpperCase().includes(q)) list.push(k)
      }

      setResult(list)
    }
    // isReady 的变更标志着后台高效索引已就绪，需触发搜索逻辑切换至高性能路径
  }, [cat, value, isReady, enabled])

  return {
    /** 命中的联想词条列表 */
    result,

    /** 词条 → 条目 Id 映射 (点击联想项时取 Id) */
    substrings
  }
}
