/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 竞拍公示列表逻辑
 */
import { useState } from 'react'
import { useStableFn } from '@utils/hooks'

/** 明细列表下拉刷新 */
export function useAssetRefresh(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = useStableFn(async () => {
    if (refreshing) return
    setRefreshing(true)
    try {
      await refresh()
    } finally {
      setRefreshing(false)
    }
  })
  return { refreshing, onRefresh }
}
