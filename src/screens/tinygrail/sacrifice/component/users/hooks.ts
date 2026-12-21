/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会展开展示数量
 */
import { useState } from 'react'
import { useStableFn } from '@utils/hooks'
import { BOARD_INITIAL_SIZE, BOARD_PAGE_SIZE } from './ds'

/** 董事会成员分页展示 */
export function useVisibleCount(total: number) {
  const [visibleCount, setVisibleCount] = useState(BOARD_INITIAL_SIZE)
  const visible = Math.min(total, visibleCount)
  const remain = Math.max(0, total - visible)
  const showMore = useStableFn(() => {
    setVisibleCount(count => Math.min(total, count + BOARD_PAGE_SIZE))
  })
  return {
    /** 当前可见数量 */
    visible,

    /** 剩余未展示数量 */
    remain,

    /** 追加展示 */
    showMore
  }
}
