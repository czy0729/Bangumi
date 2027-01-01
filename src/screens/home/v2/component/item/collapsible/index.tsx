/*
 * @Author: czy0729
 * @Date: 2024-01-20 08:29:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:08
 */
import { useContext, useEffect, useState } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { ExpandProgress } from '../container'
import Eps from '../eps'

import type { LayoutChangeEvent } from 'react-native'
import type { Ctx } from '../../../types'
import type { PanelProps, Props } from './types'

function Collapsible(props: Props) {
  const { $ } = useStore<Ctx>()
  const expanded = $.isItemExpanded(props.subjectId)
  const progress = useContext(ExpandProgress)
  const [initiallyExpanded] = useState(expanded)
  if (!progress) return null

  return (
    <Panel {...props} expanded={expanded} initiallyExpanded={initiallyExpanded} progress={progress} />
  )
}

function Panel({ subjectId, isFirst, expanded, initiallyExpanded, progress }: PanelProps) {
  const [height, setHeight] = useState<number>()
  const measured = height !== undefined

  useEffect(() => {
    if (!measured) return
    progress.value = withTiming(expanded ? 1 : 0, {
      duration: 300,
      easing: Easing.out(Easing.cubic)
    })
  }, [expanded, measured, progress])

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    setHeight(event.nativeEvent.layout.height)
  })
  const animatedStyle = useAnimatedStyle(() => ({
    height: measured ? height * progress.value : initiallyExpanded ? undefined : 0,
    overflow: 'hidden'
  }))

  if (!expanded && !measured) return null

  // 绝对定位的内层独立测量自然高度，外层只裁切可见区域。
  const natural = initiallyExpanded && !measured
  return (
    <Animated.View
      style={natural ? undefined : animatedStyle}
      pointerEvents={expanded ? 'auto' : 'none'}
    >
      <View
        style={natural ? undefined : { position: 'absolute', top: 0, left: 0, right: 0 }}
        onLayout={handleLayout}
      >
        <Eps subjectId={subjectId} isFirst={isFirst} progressive={!initiallyExpanded} />
      </View>
    </Animated.View>
  )
}

export default observer(Collapsible)
