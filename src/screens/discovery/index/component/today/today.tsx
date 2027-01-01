/*
 * @Author: czy0729
 * @Date: 2022-09-10 08:07:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { useCallback, useEffect, useState } from 'react'
import { FlatList, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { ScrollViewHorizontal, Text, Touchable } from '@components'
import { stl } from '@utils'
import { memo } from '@utils/decorators'
import { WEB } from '@constants'
import { formatTime } from '../../../calendar/utils'
import CoverToday from '../cover/today'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'
import { useTimeline } from './hooks'
import { TIME_SIZE } from './styles'
import { STEP } from './utils'

import type { ListRenderItemInfo, ScrollViewProps } from 'react-native'
import type { TimelineItem } from './utils'

function keyExtractor(item: TimelineItem) {
  return String(item.data.id)
}

function TimelineList({
  timeline,
  styles,
  onMore
}: Pick<typeof DEFAULT_PROPS, 'styles' | 'onMore'> & {
  timeline: ReturnType<typeof useTimeline>
}) {
  const { items, nowIndex, list, width, offset, onScroll, onScrollBeginDrag } = timeline
  const [contentOffset] = useState<ScrollViewProps['contentOffset']>(() => ({ x: offset, y: 0 }))
  const inset = styles.content.paddingHorizontal
  const getItemLayout = useCallback(
    (_: ArrayLike<TimelineItem>, index: number) => ({
      index,
      length: STEP,
      offset: inset + index * STEP
    }),
    [inset]
  )
  const renderScrollComponent = useCallback(
    (props: ScrollViewProps) => <ScrollViewHorizontal {...props} onMore={onMore} />,
    [onMore]
  )

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TimelineItem>) => {
      const past = index < nowIndex
      const prev = items[index - 1]
      const start = prev?.label !== item.label
      const end = items[index + 1]?.label !== item.label
      const time = prev?.day !== item.day ? item.label : start ? formatTime(item.time) : ' '
      return (
        <View style={styles.item}>
          <CoverToday data={item.data} label={item.label} past={past} />
          <View style={stl(styles.line, start && styles.lineStart, end && styles.lineEnd)} />
          {index === nowIndex && <View style={stl(styles.now, styles.before)} />}
          {index === items.length - 1 && nowIndex === items.length && (
            <View style={stl(styles.now, styles.after)} />
          )}
          <Text style={styles.time} size={TIME_SIZE} numberOfLines={1}>
            {time}
          </Text>
        </View>
      )
    },
    [items, nowIndex, styles]
  )

  return (
    <FlatList
      ref={list}
      contentContainerStyle={stl(styles.content, offset > 0 && { minWidth: offset + width })}
      horizontal
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      initialScrollIndex={Math.max(0, Math.floor((contentOffset.x - inset) / STEP))}
      contentOffset={contentOffset}
      initialNumToRender={Math.ceil(width / STEP) + 2}
      windowSize={5}
      renderScrollComponent={WEB ? undefined : renderScrollComponent}
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={16}
      onScroll={onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
    />
  )
}

function ReturnButton({
  styles,
  side,
  visible,
  onReturn
}: Pick<typeof DEFAULT_PROPS, 'styles'> & {
  side: 'left' | 'right'
  visible: boolean
  onReturn: () => void
}) {
  const progress = useSharedValue(0)
  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, {
      duration: visible ? 320 : 240,
      easing: Easing.inOut(Easing.sin)
    })
  }, [progress, visible])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.92,
    transform: [{ scale: 0.92 + progress.value * 0.08 }]
  }))

  return (
    <Animated.View
      style={[styles.floating, styles[side], animatedStyle]}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      <Touchable style={styles.button} accessibilityLabel='回到现在' onPress={onReturn}>
        <View style={styles.pill}>
          <Text type='desc' size={12} align='center'>
            现在
          </Text>
        </View>
      </Touchable>
    </Animated.View>
  )
}

const Today = memo(
  props => {
    const { styles, onMore } = props
    const timeline = useTimeline(props)
    const { items, width, side, onLayout, onReturn } = timeline
    if (!items.length) return null

    return (
      <View style={styles.container} onLayout={onLayout}>
        {!!width && <TimelineList timeline={timeline} styles={styles} onMore={onMore} />}
        <ReturnButton styles={styles} side='left' visible={side === 'left'} onReturn={onReturn} />
        <ReturnButton styles={styles} side='right' visible={side === 'right'} onReturn={onReturn} />
      </View>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Today
