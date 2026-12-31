/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 原生列表与分组、动画分流
 */
import { memo, useRef } from 'react'
import { FlatList, SectionList } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'
import EnteringExiting from '../list-view/entering-exiting'
import { AnimatedFlatList, AnimatedSectionList } from '../list-view/list/ds'
import { useItemLayout } from './hooks'

import type { ComponentType } from 'react'
import type { SharedValue } from 'react-native-reanimated'
import type { FlatListRef } from '../list-view/types'
import type { NativeListProps } from './types'

const ReanimatedFlatList = Animated.createAnimatedComponent(FlatList)

type OffsetFlatListProps<T> = Omit<
  NativeListProps<T>,
  | 'connectRef'
  | 'animated'
  | 'sections'
  | 'data'
  | 'skipEnteringExitingAnimations'
  | 'estimatedItemHeight'
  | 'itemHeightKey'
  | 'generation'
> & {
  connectRef?: (ref: FlatListRef) => void
  data?: T[]
  scrollOffset: SharedValue<number>
}

type OffsetFlatProps<T> = Omit<OffsetFlatListProps<T>, 'connectRef' | 'scrollOffset'>

function OffsetFlatList<T>({
  scrollOffset,
  connectRef,
  onScroll,
  ...other
}: OffsetFlatListProps<T>) {
  const onScrollRef = useRef(onScroll)
  onScrollRef.current = onScroll
  const dispatchScroll = useStableFn(
    (
      x: number,
      y: number,
      width: number,
      height: number,
      contentWidth: number,
      contentHeight: number
    ) => {
      const handler = onScrollRef.current
      if (typeof handler !== 'function') return
      ;(handler as unknown as (event: unknown) => void)({
        nativeEvent: {
          contentOffset: { x, y },
          layoutMeasurement: { width, height },
          contentSize: { width: contentWidth, height: contentHeight }
        }
      })
    }
  )
  const scrollHandler = useAnimatedScrollHandler(
    {
      onScroll: event => {
        'worklet'
        const { x, y } = event.contentOffset
        scrollOffset.value = y
        scheduleOnRN(
          dispatchScroll,
          x,
          y,
          event.layoutMeasurement.width,
          event.layoutMeasurement.height,
          event.contentSize.width,
          event.contentSize.height
        )
      }
    },
    [dispatchScroll, scrollOffset]
  )
  const flat = {
    ...(other as OffsetFlatProps<T>),
    onScroll: scrollHandler,
    ref: connectRef
  }
  const Flat = ReanimatedFlatList as unknown as ComponentType<typeof flat>
  return <Flat {...flat} />
}

function List<T>(props: NativeListProps<T>) {
  const {
    connectRef,
    animated,
    sections,
    data,
    skipEnteringExitingAnimations,
    estimatedItemHeight: _estimate,
    itemHeightKey: _key,
    generation: _generation,
    scrollOffset,
    ...other
  } = props
  const layout = useItemLayout(props)
  if (
    scrollOffset &&
    !sections &&
    !skipEnteringExitingAnimations &&
    (other.onScroll == null || typeof other.onScroll === 'function')
  ) {
    return (
      <OffsetFlatList<T>
        {...other}
        {...layout}
        data={data}
        connectRef={connectRef}
        scrollOffset={scrollOffset}
      />
    )
  }
  const base = { ...other, ref: connectRef }
  const flat = { ...base, ...layout, data }
  if (skipEnteringExitingAnimations) {
    const AnimatedItems = EnteringExiting as ComponentType<
      typeof flat & { skipEnteringExitingAnimations: number }
    >
    return <AnimatedItems {...flat} skipEnteringExitingAnimations={skipEnteringExitingAnimations} />
  }
  if (sections) {
    // RN Animated 将分组泛型擦除为 unknown，实例统一交给滚动代理。
    const Section = (animated ? AnimatedSectionList : SectionList) as unknown as ComponentType<
      typeof base & { sections: typeof sections }
    >
    return <Section {...base} sections={sections} />
  }
  const Flat = (animated ? AnimatedFlatList : FlatList) as unknown as ComponentType<typeof flat>
  return <Flat {...flat} />
}

export default memo(List) as typeof List
