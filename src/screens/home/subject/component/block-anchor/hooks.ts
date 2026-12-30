/*
 * @Author: czy0729
 * @Date: 2026-12-30 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 *
 * 锚点首次布局后注册，零高度也有效
 */
import { useCallback, useRef } from 'react'
import { useStableFn } from '@utils/hooks'

import type { ViewInstance } from '@types'
import type { HandleBlockRef } from '../../types'

export function useBlockAnchor(title: string, onBlockRef: HandleBlockRef) {
  const node = useRef<ViewInstance>(null)
  const ready = useRef<ViewInstance>(null)
  const ref = useCallback(
    (view: ViewInstance | null) => {
      node.current = view
      if (!view || view === ready.current) onBlockRef(view, title)
    },
    [onBlockRef, title]
  )
  const onLayout = useStableFn(() => {
    if (!node.current || ready.current === node.current) return
    ready.current = node.current
    onBlockRef(node.current, title)
  })
  return { ref, onLayout }
}
