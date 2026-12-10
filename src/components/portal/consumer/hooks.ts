/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:44:35
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:44:35
 */
import { useEffect, useRef } from 'react'
import { mountPortal, unmountPortal, updatePortal } from '../utils'

import type { ReactNode } from 'react'
import type { Manager } from '../types'

/** PortalConsumer 挂载/更新/卸载逻辑, priority 决定绘制层级 (仅挂载时生效) */
export const usePortalConsumer = (
  manager: Manager | null,
  children: ReactNode,
  priority: number = 0
): void => {
  const keyRef = useRef<number | null>(null)

  useEffect(() => {
    if (!manager) {
      throw new Error(
        'Looks like you forgot to wrap your root component with `Provider` component.\n\n'
      )
    }
    keyRef.current = mountPortal(manager, children, priority)
    return () => {
      unmountPortal(manager, keyRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager])

  useEffect(() => {
    if (!manager) return
    updatePortal(manager, keyRef.current, children)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children, manager])
}
