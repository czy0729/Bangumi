/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志列表
 */
import { useCallback, useMemo, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { ListView, Loading, MaskGradient } from '@components'
import { getMaskColors } from '@components/scroll-view/mask/utils'
import { _, tinygrailStore } from '@stores'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import {
  MASK_FADE_DISTANCE,
  MASK_FADE_SIZE,
  MASK_MIDDLE_ALPHA,
  STARS_LOG_ITEM_ESTIMATE_HEIGHT
} from '../ds'
import Chart from '../chart'
import Log from '../log'
import { memoStyles } from './styles'

import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import type { ListViewScrollMethods } from '@components'
import type { Props } from './types'

function List({ navigation, onToggle, onHeaderRefresh, onFooterRefresh }: Props) {
  const styles = memoStyles()
  const listRef = useRef<ListViewScrollMethods>(null)
  const listY = useSharedValue(0)
  const contentHeight = useSharedValue(0)
  const viewportHeight = useSharedValue(0)
  const maskRgb = _.colorTinygrailContainerRaw.join()
  const maskColors = useMemo(() => getMaskColors(maskRgb, MASK_MIDDLE_ALPHA), [maskRgb])

  const handleListLayout = useCallback(
    (e: { nativeEvent: { layout: { height: number } } }) => {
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

  const handleRef = useCallback((ref: ListViewScrollMethods | null) => {
    listRef.current = ref
  }, [])
  const handleRenderItem = useCallback(
    ({ item }) => <Log navigation={navigation} {...item} onToggle={onToggle} />,
    [navigation, onToggle]
  )
  const handleChartPress = useCallback((index: number) => {
    listRef.current?.scrollToIndex?.({
      animated: true,
      index
    })
  }, [])

  if (!tinygrailStore.starLogs._loaded) {
    return <Loading style={styles.loading} color={_.colorTinygrailIcon} />
  }

  return (
    <>
      <View style={styles.body} onLayout={handleListLayout}>
        <ListView
          {...TINYGRAIL_LIST_PROPS}
          ref={handleRef}
          style={styles.list}
          contentContainerStyle={styles.content}
          data={tinygrailStore.starLogs}
          estimatedItemHeight={STARS_LOG_ITEM_ESTIMATE_HEIGHT}
          keyExtractor={(item, index) => `${item.id || item.monoId}-${index}`}
          renderItem={handleRenderItem}
          onHeaderRefresh={onHeaderRefresh}
          onFooterRefresh={onFooterRefresh}
          onScroll={handleListScroll}
          onContentSizeChange={handleContentSizeChange}
          onScrollToIndexFailed={info => {
            listRef.current?.scrollToOffset?.({
              offset: STARS_LOG_ITEM_ESTIMATE_HEIGHT * Math.max(0, info.index - 1),
              animated: false
            })
          }}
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
      <Chart onPress={handleChartPress} />
    </>
  )
}

export default observer(List)
