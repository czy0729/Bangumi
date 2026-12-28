/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 原生列表与分组、动画分流
 */
import { memo } from 'react'
import { FlatList, SectionList } from 'react-native'
import EnteringExiting from '../list-view/entering-exiting'
import { AnimatedFlatList, AnimatedSectionList } from '../list-view/list/ds'
import { useItemLayout } from './hooks'

import type { ComponentType } from 'react'
import type { NativeListProps } from './types'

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
    ...other
  } = props
  const layout = useItemLayout(props)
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
  const Flat = (animated ? AnimatedFlatList : FlatList) as ComponentType<typeof flat>
  return <Flat {...flat} />
}

export default memo(List) as typeof List
