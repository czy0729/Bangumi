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
import { INSET, STEP } from './utils'

import type { ListRenderItemInfo, ScrollViewProps } from 'react-native'
import type { TimelineItem } from './utils'

function getItemLayout(_: ArrayLike<TimelineItem>, index: number) {
  return { index, length: STEP, offset: INSET + index * STEP }
}

function keyExtractor(item: TimelineItem) {
  return String(item.data.id)
}

function renderScrollComponent(props: ScrollViewProps) {
  return <ScrollViewHorizontal {...props} />
}

function TimelineList({
  timeline,
  styles
}: {
  timeline: ReturnType<typeof useTimeline>
  styles: typeof DEFAULT_PROPS.styles
}) {
  const { items, nowIndex, list, width, offset, onScroll, onScrollBeginDrag } = timeline
  const [contentOffset] = useState<ScrollViewProps['contentOffset']>(() => ({ x: offset, y: 0 }))

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TimelineItem>) => {
      const past = index < nowIndex
      const next = index === nowIndex
      const end = index === items.length - 1 && nowIndex === items.length
      return (
        <View style={styles.item}>
          <Text
            type={next ? 'main' : past ? 'sub' : 'desc'}
            size={TIME_SIZE}
            bold={next}
            numberOfLines={1}
          >
            {items[index - 1]?.day !== item.day ? item.label : formatTime(item.time)}
          </Text>
          <View style={styles.track}>
            <View style={styles.line} />
            <View style={styles.dot} />
            {(next || end) && <View style={stl(styles.now, next ? styles.before : styles.after)} />}
          </View>
          <CoverToday data={item.data} label={item.label} past={past} />
        </View>
      )
    },
    [items, nowIndex, styles]
  )

  return (
    <FlatList
      ref={list}
      contentContainerStyle={styles.content}
      horizontal
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      initialScrollIndex={Math.max(0, Math.floor((contentOffset.x - INSET) / STEP))}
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
    const { styles } = props
    const timeline = useTimeline(props)
    const { items, width, side, onLayout, onReturn } = timeline
    return (
      <View style={styles.container} onLayout={onLayout}>
        {!!width && !!items.length && <TimelineList timeline={timeline} styles={styles} />}
        <ReturnButton styles={styles} side='left' visible={side === 'left'} onReturn={onReturn} />
        <ReturnButton styles={styles} side='right' visible={side === 'right'} onReturn={onReturn} />
      </View>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Today
