/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 *
 * 根浮层的触点、控件锚点与安全区定位
 */
import { Dimensions } from 'react-native'
import { WEB } from '@constants'

import type { TouchablePressEvent } from '@components/touchable'
import type { ViewInstance } from '@types'

export type OverlayAnchor = {
  /** 触点或控件中心横坐标 */
  x: number
  /** 触点或控件上沿纵坐标 */
  y: number
  /** 控件高度，触点为 0 */
  anchorHeight: number
}

const MARGIN = 8
const POPABLE_GAP = { above: 20, below: 24 }
const LIKES_GAP = { above: 10, below: 40 }
const MENU_GAP = { above: MARGIN, below: MARGIN }

/** RN 的 page 坐标相对根视图，Web 的 page 坐标包含文档滚动量 */
export function getPressAnchor(event?: TouchablePressEvent): OverlayAnchor {
  const { pageX, pageY } = event || {}
  if (!Number.isFinite(pageX) || !Number.isFinite(pageY)) {
    const { width, height } = Dimensions.get('window')
    return { x: width / 2, y: height / 2, anchorHeight: 0 }
  }

  const viewport = WEB ? (window as typeof window & { scrollX: number; scrollY: number }) : null
  return {
    x: pageX - (viewport?.scrollX ?? 0),
    y: pageY - (viewport?.scrollY ?? 0),
    anchorHeight: 0
  }
}

/** 菜单选中时以原按钮为锚点 */
export function measureOverlayAnchor(view: ViewInstance, onMeasure: (anchor: OverlayAnchor) => void) {
  const handleMeasure = (x: number, y: number, width: number, height: number) => {
    if (!(width > 0 && height > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return
    onMeasure({ x: x + width / 2, y, anchorHeight: height })
  }

  if (WEB) {
    view?.measureInWindow(handleMeasure)
    return
  }

  view?.measure((_x, _y, width, height, x, y) => handleMeasure(x, y, width, height))
}

export function getOverlayPosition(
  y: number,
  height: number,
  safeTop: number,
  safeBottom: number,
  likes?: Pick<OverlayAnchor, 'anchorHeight'> & { preferAbove: boolean }
) {
  const margin = Math.min(MARGIN, Math.max(0, (safeBottom - safeTop - height) / 2))
  const minTop = safeTop + margin
  const maxTop = safeBottom - margin - height
  const bottom = y + (likes?.anchorHeight ?? 0)
  const above = y - minTop
  const below = safeBottom - margin - bottom
  const gap = !likes ? POPABLE_GAP : likes.anchorHeight ? MENU_GAP : LIKES_GAP
  const fitsAbove = above >= height + gap.above
  const fitsBelow = below >= height + gap.below
  let showAbove = above >= below
  if (fitsAbove || fitsBelow) showAbove = fitsAbove && (!likes || likes.preferAbove || !fitsBelow)
  const top = showAbove ? y - gap.above - height : bottom + gap.below

  return {
    showAbove,
    top: Math.max(minTop, Math.min(top, maxTop))
  }
}
