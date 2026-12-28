/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 纵向列表按行测高，头部与内容留白独立计入偏移
 */
import {
  createElement,
  isValidElement,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { StyleSheet } from 'react-native'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'
import CellRenderer from '../../list-view/cell-renderer'
import HeaderMeasure from '../../list-view/header-measure'
import { LAYOUT_UPDATE_MS } from '../ds'
import { createRowCache, getPaddingTop } from '../utils'

import type { LayoutChangeEvent } from 'react-native'
import type { LayoutOptions } from '../types'

export function useItemLayout<T>({
  data,
  sections,
  numColumns = 1,
  horizontal,
  inverted,
  contentContainerStyle,
  ListHeaderComponent: header,
  estimatedItemHeight: estimate,
  itemHeightKey,
  generation,
  onLayout,
  getItemLayout,
  CellRendererComponent
}: LayoutOptions<T>) {
  const top = estimate ? getPaddingTop(StyleSheet.flatten(contentContainerStyle)) : 0
  const enabled =
    estimate > 0 &&
    top !== undefined &&
    !sections &&
    !horizontal &&
    !inverted &&
    !getItemLayout &&
    !CellRendererComponent
  const rows = Math.ceil((data?.length ?? 0) / numColumns)
  const timers = useTimerBag()
  const width = useRef(0)
  const [widthVersion, setWidthVersion] = useState(0)
  const [version, setVersion] = useState(0)
  const [headerHeight, setHeaderHeight] = useState<number | null>(null)
  const waitHeader = enabled && !!header
  useLayoutEffect(() => {
    if (!waitHeader) setHeaderHeight(null)
  }, [waitHeader])
  const measuredHeader = useMemo(() => {
    if (!waitHeader) return header
    const child = isValidElement(header) ? header : createElement(header as React.ComponentType)
    return <HeaderMeasure onMeasure={setHeaderHeight}>{child}</HeaderMeasure>
  }, [waitHeader, header])

  const cache = useMemo(
    () => (enabled ? createRowCache(estimate) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, estimate, itemHeightKey, generation, widthVersion, numColumns]
  )
  useLayoutEffect(() => {
    cache?.resize(rows)
  }, [cache, rows])
  useLayoutEffect(() => () => timers.clear(), [cache, timers])

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width
    if (next > 0 && next !== width.current) {
      if (width.current) setWidthVersion(value => value + 1)
      width.current = next
    }
    onLayout?.(event)
  })
  const measure = useStableFn((index: number, height: number) => {
    if (index < rows && cache?.measure(index, height)) {
      timers.after(LAYOUT_UPDATE_MS, () => setVersion(value => value + 1), 'layout')
    }
  })
  const Cell = useMemo(
    () => (enabled ? CellRenderer({ setHeight: measure, estimate }) : undefined),
    [enabled, measure, estimate]
  )
  const base = top + (waitHeader ? headerHeight ?? 0 : 0)
  // FlatList 浅比较 props，测量批次变化后需重新计算占位高度。
  const layout = useCallback(
    (_data: unknown, index: number) => cache.layout(index, base),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cache, base, version]
  )
  if (!enabled) return {}
  return {
    ListHeaderComponent: measuredHeader,
    CellRendererComponent: Cell,
    onLayout: handleLayout,
    getItemLayout: !waitHeader || headerHeight !== null ? layout : undefined
  }
}
