/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 矩形树图与拖拽提示
 */
import { useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Activity, Text } from '@components'
import { useStableFn } from '@utils/hooks'
import GrailChip from '../chip'
import Item from './item'
import { layoutTiles } from './utils'
import { memoStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { DragHint, Frame, Props } from './types'

function GrailTreeMap({
  nodes,
  hasHidden,
  other,
  portrait,
  actions,
  menuTitle,
  onSelect,
  onHide,
  loading,
  emptyText,
  onRestore,
  onRefresh
}: Props) {
  const styles = memoStyles()
  const [frame, setFrame] = useState<Frame>({ width: 0, height: 0 })
  const tiles = useMemo(() => layoutTiles(nodes, frame, other), [nodes, frame, other])
  const handleLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout
    if (frame.width !== width || frame.height !== height) setFrame({ width, height })
  })
  const hint = useSharedValue<DragHint>(hasHidden ? 'done' : 'ready')
  useEffect(() => {
    if (hasHidden) hint.value = 'done'
  }, [hasHidden, hint])
  const hintStyle = useAnimatedStyle(() => {
    if (hint.value === 'ready') return { opacity: 0 }
    const fading = hint.value === 'done' || hint.value === 'doneTop' || hint.value === 'doneBottom'
    const bottom = hint.value === 'bottom' || hint.value === 'doneBottom'
    return {
      opacity: withTiming(fading ? 0 : 1, { duration: 100 }),
      transform: [{ translateY: bottom ? frame.height - 56 : 16 }]
    }
  })

  if (!nodes.length) {
    return (
      <View style={styles.empty}>
        {loading ? (
          <Activity color={styles.secondary.color} />
        ) : (
          <>
            <Text style={styles.secondary} size={14}>
              {emptyText}
            </Text>
            <GrailChip
              title={onRestore ? '恢复全部' : '重新加载'}
              active
              onPress={onRestore ?? onRefresh}
            />
          </>
        )}
      </View>
    )
  }

  return (
    <View style={styles.chart} onLayout={handleLayout}>
      {tiles.map(tile => (
        <Item
          key={tile.id}
          tile={tile}
          portrait={portrait}
          actions={actions}
          menuTitle={menuTitle}
          onSelect={onSelect}
          onHide={onHide}
          hint={hint}
          upperHalf={tile.top + tile.height / 2 < frame.height / 2}
        />
      ))}
      <Animated.View pointerEvents='none' style={[styles.hint, hintStyle]}>
        <Text style={styles.secondary} size={12}>
          松手隐藏 · 拖回取消
        </Text>
      </Animated.View>
    </View>
  )
}

export default observer(GrailTreeMap)
