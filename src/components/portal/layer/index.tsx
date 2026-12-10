/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:45:10
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:45:10
 */
import { memo } from 'react'
import PortalItemView from '../item'
import { usePortalKeys } from './hooks'

import type { PortalStore } from '../types'

/** 门户层: 只有增删/排序变化才重渲染, 内容更新下沉到单个 item */
const PortalLayer = memo(function PortalLayer({ manager }: { manager: PortalStore }) {
  const keys = usePortalKeys(manager)

  return (
    <>
      {keys.map(key => (
        <PortalItemView key={key} manager={manager} itemKey={key} />
      ))}
    </>
  )
})

export default PortalLayer
