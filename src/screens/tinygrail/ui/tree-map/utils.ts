/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 树图汇总、布局与拖拽
 */
import treemap from '@utils/thirdParty/treemap'
import { ROW_AVATAR_SIZE, SPACE } from '../theme'

import type { Entry, Frame, Tile, TreeLayout, TreeNode } from './types'

const MAX_TILES = 16
const MIN_RATIO = 0.0088
const OTHERS_MAX_RATIO = 0.25
export const DRAG_START = 6
export const DRAG_HIDE_DISTANCE = 56
export const DRAG_MIN_SCALE = 0.4
const DRAG_SCALE_RANGE = 1 - DRAG_MIN_SCALE

export function summarizeEntries(entries: Entry[], relativeToTop: boolean = false) {
  const sorted = entries
    .filter(({ amount }) => Number.isFinite(amount) && amount > 0)
    .sort((a, b) => b.amount - a.amount)
  const total = sorted.reduce((sum, item) => sum + item.amount, 0)
  const nodes: TreeNode[] = []
  // 持仓分散时以首屏候选项合计作为面积门槛，占比仍按全量计算。
  const base = relativeToTop
    ? sorted.slice(0, MAX_TILES).reduce((sum, item) => sum + item.amount, 0)
    : total
  let others = 0
  for (const item of sorted) {
    if (nodes.length >= MAX_TILES || item.amount < base * MIN_RATIO) {
      others += item.amount
      continue
    }
    nodes.push({ ...item, rank: nodes.length + 1, ratio: item.amount / total })
  }
  const count = sorted.length - nodes.length
  const other: TreeNode | undefined =
    count > 0 && others > 0
      ? {
          id: 'others',
          name: `其他 ${count} 个`,
          amount: others,
          ratio: others / total,
          rank: 0,
          others: true
        }
      : undefined
  return { total, nodes, others, count, other }
}

export function dragState(dx: number, dy: number) {
  'worklet'
  const distance = Math.sqrt(dx * dx + dy * dy)
  const progress = Math.max(
    0,
    Math.min(1, (distance - DRAG_START) / (DRAG_HIDE_DISTANCE - DRAG_START))
  )
  return {
    scale: 1 - DRAG_SCALE_RANGE * progress,
    opacity: 1 - 0.45 * progress,
    armed: distance >= DRAG_HIDE_DISTANCE
  }
}

export function layoutTiles(nodes: TreeNode[], { width, height }: Frame, other?: TreeNode) {
  const tiles: Tile[] = []
  if (!nodes.length || width <= 0 || height <= 0) return tiles

  const regular = nodes.reduce((sum, node) => sum + node.amount, 0)
  const total = regular + (other?.amount ?? 0)
  let scale = 1
  let otherWeight = other?.amount ?? 0
  if (
    other &&
    nodes.length >= 2 &&
    total > 0 &&
    other.amount > total * OTHERS_MAX_RATIO
  ) {
    otherWeight = total * OTHERS_MAX_RATIO
    scale = (total - otherWeight) / regular
  }
  const children = nodes.map(data => ({ weight: data.amount * scale, data }))
  if (other) children.push({ weight: otherWeight, data: other })

  // 布局库会修改权重并写入父节点，回调还包含没有 data 的根节点。
  const tree = treemap as TreeLayout
  tree.squarify(
    {
      frame: { x: 0, y: 0, width, height },
      nodes: children
    },
    (left, top, w, h, { data }) => {
      if (!data) return
      const large = w >= 88 && h >= 88
      tiles.push({
        ...data,
        left,
        top,
        width: w,
        height: h,
        large,
        showAmount: w >= 56 && h >= 72,
        nameHeight: h < 30 ? 0 : large ? 15 : 12,
        shareHeight: large ? 17 : 13
      })
    }
  )
  return tiles
}

export function getAvatarSize(tile: Tile, lineHeight: (size: number, height: number) => number) {
  if (tile.others || !tile.nameHeight) return 0
  const { width, height, large, showAmount, nameHeight, shareHeight } = tile
  const textHeight =
    lineHeight(large ? 12 : 10, nameHeight) +
    lineHeight(large ? 14 : 11, shareHeight) +
    (showAmount ? lineHeight(large ? 11 : 9, 13) : 0)
  const available = height - SPACE.inline - SPACE.row * 2 - SPACE.inline - textHeight
  const size = Math.floor(Math.min(ROW_AVATAR_SIZE, (width - SPACE.inline) / 2, available))
  return size >= 20 ? size : 0
}
