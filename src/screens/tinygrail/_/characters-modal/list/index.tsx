/*
 * @Author: czy0729
 * @Date: 2020-07-09 10:24:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 04:40:00
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import { Keyboard, View } from 'react-native'
import { observer } from 'mobx-react'
import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { MaskGradient } from '@components'
import { getMaskColors } from '@components/scroll-view/mask/utils'
import { parseColor } from '@components/linear-gradient/utils'
import { PaginationList } from '@_'
import { _ } from '@stores'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'
import { PAGE_BG } from '@tinygrail/ui'
import {
  EMPTY_ITEMS,
  GRID_BATCH_ROWS,
  GRID_COLUMNS,
  GRID_INITIAL_ROWS,
  GRID_PAGE_ROWS,
  MASK_FADE_DISTANCE,
  MASK_FADE_SIZE,
  MASK_MIDDLE_ALPHA,
  ROW_PAGE_ROWS
} from './ds'
import { GRID_GAP, GRID_SELECTION_EXTEND } from '../ds'
import { styles } from './styles'

import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ViewStyle } from 'react-native'
import type { PickItem } from '../types'
import type { Props, Row } from './types'

function List({ data, variant = 'grid', columns = GRID_COLUMNS, renderItem }: Props) {
  const [width, setWidth] = useState(0)
  const listY = useSharedValue(0)
  const contentHeight = useSharedValue(0)
  const viewportHeight = useSharedValue(0)
  const maskColor = _.select(...PAGE_BG)
  const maskRgb = useMemo(() => {
    const parsed = parseColor(maskColor)
    return parsed ? `${parsed.r}, ${parsed.g}, ${parsed.b}` : '0, 0, 0'
  }, [maskColor])
  const maskColors = useMemo(() => getMaskColors(maskRgb, MASK_MIDDLE_ALPHA), [maskRgb])

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const next = e.nativeEvent.layout.width
      setWidth(prev => (prev === next ? prev : next))
      viewportHeight.value = e.nativeEvent.layout.height
    },
    [viewportHeight]
  )
  const handleContentSizeChange = useCallback(
    (_: number, height: number) => {
      contentHeight.value = height
    },
    [contentHeight]
  )
  const handleListScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      Keyboard.dismiss()
      listY.value = e.nativeEvent.contentOffset.y
    },
    [listY]
  )
  const topMaskStyleValue = useAnimatedStyle(() => ({
    opacity: interpolate(listY.value, [0, MASK_FADE_DISTANCE], [0, 1], Extrapolation.CLAMP)
  }))
  const bottomMaskStyleValue = useAnimatedStyle(() => {
    const maxScroll = contentHeight.value - viewportHeight.value
    return {
      opacity: interpolate(
        listY.value,
        [maxScroll - MASK_FADE_DISTANCE, maxScroll],
        [1, 0],
        Extrapolation.CLAMP
      )
    }
  })
  const topMaskStyle = useRef(topMaskStyleValue).current
  const bottomMaskStyle = useRef(bottomMaskStyleValue).current

  const list = data?.list || EMPTY_ITEMS

  const rows = useMemo<Row[]>(() => {
    const next: Row[] = []
    for (let i = 0; i < list.length; i += columns) {
      const slice = list.slice(i, i + columns)
      if (slice.length) next.push({ id: String(slice[0].id ?? i), items: slice })
    }
    return next
  }, [columns, list])

  const cardWidth =
    width > 0
      ? Math.floor((width - GRID_SELECTION_EXTEND * 2 - GRID_GAP * (columns - 1)) / columns)
      : 0
  const cardStyle = useMemo<ViewStyle>(() => ({ width: cardWidth }), [cardWidth])

  const renderRow = useCallback(
    ({ item }: { item: Row }) => {
      if (!cardWidth) return null
      return (
        <View style={styles.row}>
          {item.items.map(card => (
            <View key={String(card.id)} style={cardStyle}>
              {renderItem(card, cardWidth)}
            </View>
          ))}
        </View>
      )
    },
    [cardStyle, cardWidth, renderItem]
  )

  const handleKeyExtractor = useCallback((row: Row) => String(row.id), [])
  const handleRowKeyExtractor = useCallback((item: PickItem) => String(item.id), [])
  const renderRowItem = useCallback(
    ({ item }: { item: PickItem }) => renderItem(item, 0),
    [renderItem]
  )

  if (!data) return null

  if (variant === 'row') {
    return (
      <View style={styles.wrap} onLayout={handleLayout}>
        <PaginationList
          {...TINYGRAIL_LIST_PROPS}
          style={styles.list}
          contentContainerStyle={styles.contentContainer}
          data={list}
          limit={ROW_PAGE_ROWS}
          keyExtractor={handleRowKeyExtractor}
          showMesume={false}
          footerEmptyDataText={!!data._loaded && !list.length ? '没有符合的结果' : '加载中...'}
          renderItem={renderRowItem}
          onScroll={handleListScroll}
          onContentSizeChange={handleContentSizeChange}
        />
        <MaskGradient
          positionStyle={styles.maskTop}
          animatedStyle={topMaskStyle}
          colors={maskColors}
          height={MASK_FADE_SIZE}
        />
        <MaskGradient
          positionStyle={styles.maskBottom}
          animatedStyle={bottomMaskStyle}
          colors={maskColors}
          height={MASK_FADE_SIZE}
          reverse
        />
      </View>
    )
  }

  return (
    <View style={styles.wrap} onLayout={handleLayout}>
      <PaginationList
        {...TINYGRAIL_LIST_PROPS}
        style={styles.list}
        contentContainerStyle={[styles.contentContainer, styles.gridContentContainer]}
        data={rows}
        limit={GRID_PAGE_ROWS}
        keyExtractor={handleKeyExtractor}
        initialNumToRender={GRID_INITIAL_ROWS}
        maxToRenderPerBatch={GRID_BATCH_ROWS}
        showMesume={false}
        footerEmptyDataText={!!data._loaded && !list.length ? '没有符合的结果' : '加载中...'}
        renderItem={renderRow}
        onScroll={handleListScroll}
        onContentSizeChange={handleContentSizeChange}
      />
      <MaskGradient
        positionStyle={styles.maskTop}
        animatedStyle={topMaskStyle}
        colors={maskColors}
        height={MASK_FADE_SIZE}
      />
      <MaskGradient
        positionStyle={styles.maskBottom}
        animatedStyle={bottomMaskStyle}
        colors={maskColors}
        height={MASK_FADE_SIZE}
        reverse
      />
    </View>
  )
}

export default observer(List)
