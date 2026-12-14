/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 列表滚动控制
 */
import { useEffect, useRef } from 'react'
import { useStableFn } from '@utils/hooks'

import type { ListViewScrollMethods } from '@components'
import type { UseScrollTopOnRefreshOptions } from './types'

/**
 * 列表内容被整批替换后回顶, 追加分页不动
 * @returns 传给 ListView 的 ref 回调
 */
export function useScrollTopOnRefresh({ loaded, page, identity }: UseScrollTopOnRefreshOptions) {
  const listRef = useRef<ListViewScrollMethods | null>(null)

  /** 只在实例非空时保存, 避免卸载回调把引用清掉 */
  const handleRef = useStableFn((ref: unknown) => {
    if (ref) listRef.current = ref as ListViewScrollMethods
  })

  // 换成另一份结果 (关键字或类型变化) 时回顶, 该结果可能已翻过页
  useEffect(() => {
    listRef.current?.scrollToOffset?.({
      offset: 0,
      animated: false
    })
  }, [identity])

  // 同一份结果重新拉到第 1 页后回顶
  useEffect(() => {
    if (page !== 1) return

    listRef.current?.scrollToOffset?.({
      offset: 0,
      animated: false
    })
  }, [loaded, page])

  return handleRef
}
