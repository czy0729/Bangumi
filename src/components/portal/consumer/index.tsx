/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:44:39
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:44:39
 */
import { usePortalConsumer } from './hooks'

import type { ReactNode } from 'react'
import type { Manager } from '../types'

/** 命令式 PortalConsumer: 不渲染 DOM, 只把 children 提交给 host */
function PortalConsumer({ manager, children }: { manager: Manager | null; children?: ReactNode }) {
  usePortalConsumer(manager, children as ReactNode)
  return null
}

export default PortalConsumer
