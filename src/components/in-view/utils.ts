/*
 * @Author: czy0729
 * @Date: 2026-03-16 07:26:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-16 07:29:16
 */
import type { InViewContentMode, InViewFastPathOptions } from './types'

/**
 * 可视底部是否已进入提前渲染区域
 * @param visibleBottom 页面可视底部坐标, false/undefined 表示未启用
 * @param targetY InView 触发 Y 坐标
 * @param distance 提前渲染距离
 */
export function isInViewVisible(
  visibleBottom: number | false | undefined,
  targetY: number,
  distance: number
): boolean {
  return typeof visibleBottom === 'number' && visibleBottom + distance >= targetY
}

/** 不需要懒渲染/订阅的 fast path */
export function isInViewFastPath({
  web,
  hasState,
  hasVisibleBottom,
  keepMounted,
  index
}: InViewFastPathOptions): boolean {
  return (
    web ||
    !hasState ||
    !hasVisibleBottom ||
    (!keepMounted && typeof index === 'number' && index < 8)
  )
}

/** 根据 fast path / keepMounted / shown 决定子树渲染方式 */
export function getInViewContentMode(
  isFastPath: boolean,
  keepMounted: boolean,
  shown: boolean
): InViewContentMode {
  if (isFastPath) return 'fast'
  if (keepMounted) return 'context'

  return shown ? 'children' : 'hidden'
}

/**
 * 计算 InView 的触发 Y 坐标
 * @param index 当前元素的索引
 * @param itemHeight 单个元素的高度
 * @param baseOffset 基础偏移量（例如顶部容器或 header 的高度）
 * @param columnCount 列数，默认为 1
 */
export function computeInViewY(
  index: number,
  itemHeight: number,
  baseOffset: number = 0,
  columnCount: number = 1
): number {
  const row = Math.floor(index / columnCount) + 1
  return Math.floor(itemHeight * row + baseOffset)
}
