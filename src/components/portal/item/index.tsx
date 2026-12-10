/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:44:59
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:44:59
 */
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { usePortalItem } from './hooks'

import type { PortalStore } from '../types'

/** 单个门户: 只有自己的 children 变化时才重渲染 */
const PortalItemView = memo(function PortalItemView({
  manager,
  itemKey
}: {
  manager: PortalStore
  itemKey: number
}) {
  const item = usePortalItem(manager, itemKey)
  if (!item) return null

  /** 用 priority + 同层稳定序号计算层级, 避免全局 key 无限增长导致层级反转 */
  return (
    <View
      collapsable={false}
      /* Need collapsable=false here to clip the elevations, otherwise they appear above sibling components */
      pointerEvents='box-none'
      style={[StyleSheet.absoluteFill, { zIndex: 1000 + item.priority * 1_000_000 + item.order }]}
    >
      {item.children}
    </View>
  )
})

export default PortalItemView
