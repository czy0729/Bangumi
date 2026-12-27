/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 小圣杯矩形树图参数
 */
import type { ComponentType } from 'react'
import type { SharedValue } from 'react-native-reanimated'
import type { Id } from '@types'

export type Entry = {
  id: Id
  name: string
  avatar?: string
  amount: number
  valueText?: string
  direction?: 'up' | 'down'
  others?: boolean
}

export type TreeNode = Entry & { ratio: number; rank: number }

export type Frame = { width: number; height: number }

export type Tile = TreeNode & Frame & {
  left: number
  top: number
  large: boolean
  showAmount: boolean
  nameHeight: number
  shareHeight: number
}

export type PortraitProps = Pick<Tile, 'avatar' | 'id' | 'name'> & { avatarSize: number }

export type DragHint = 'ready' | 'top' | 'bottom' | 'done' | 'doneTop' | 'doneBottom'

export type TileProps = Pick<Props, 'portrait' | 'actions' | 'menuTitle' | 'onSelect' | 'onHide'> & {
  tile: Tile
  hint: SharedValue<DragHint>
  upperHalf: boolean
}

export type Props = {
  nodes: TreeNode[]
  hasHidden: boolean
  other?: TreeNode
  portrait: ComponentType<PortraitProps>
  actions: readonly string[]
  menuTitle: (node: TreeNode) => string
  onSelect: (node: TreeNode, title: string) => void
  onHide: (id: Id) => void
  loading: boolean
  emptyText: string
  onRestore?: () => void
  onRefresh: () => void
}

export type TreeLayout = {
  squarify: (
    root: {
      frame: Frame & { x: number; y: number }
      nodes: { weight: number; data: TreeNode }[]
    },
    visit: (x: number, y: number, w: number, h: number, node: { data?: TreeNode }) => void
  ) => void
}
