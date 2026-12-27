/*
 * @Author: czy0729
 * @Date: 2026-12-28 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 标签滚动区：iOS 用透明度遮罩，Android 使用原生滚动渐隐
 */
import { PixelRatio, View } from 'react-native'
import Animated, {
  useAnimatedRef,
  useAnimatedStyle,
  useScrollViewOffset,
  useSharedValue
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import MaskedViewBase from '@react-native-masked-view/masked-view'
import { LinearGradient, ScrollView } from '@components'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { IOS } from '@constants'
import { memoStyles } from './styles'

import type { ComponentType, PropsWithChildren, ReactElement } from 'react'
import type { LayoutChangeEvent, ViewProps } from 'react-native'
import type { ScrollTo } from '@components'
import type { ScrollViewInstance } from '@types'

const MaskedView = MaskedViewBase as unknown as ComponentType<
  PropsWithChildren<ViewProps & { maskElement: ReactElement }>
>
const TOP = ['transparent', 'black']
const BOTTOM = ['black', 'transparent']

const MaskedScroll = observer(({ children }: PropsWithChildren) => {
  const styles = memoStyles()
  const scrollRef = useAnimatedRef<ScrollViewInstance>()
  const y = useScrollViewOffset(scrollRef)
  const viewport = useSharedValue(0)
  const content = useSharedValue(0)
  const connect = useStableFn((_scrollTo: ScrollTo | null, node?: ScrollViewInstance | null) => {
    scrollRef(node ?? null)
  })
  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    viewport.value = event.nativeEvent.layout.height
  })
  const handleContentSize = useStableFn((_width: number, height: number) => {
    content.value = height
  })

  // 不透明补片随边缘距离减弱，露出底下的透明渐变。
  const top = styles.top.height
  const bottom = styles.bottom.height
  const topFill = useAnimatedStyle(() => {
    const distance = viewport.value ? Math.min(y.value, content.value - viewport.value) : 0
    return { opacity: 1 - Math.min(1, Math.max(0, distance) / top) }
  })
  const bottomFill = useAnimatedStyle(() => {
    const distance = viewport.value ? content.value - viewport.value - Math.max(0, y.value) : 0
    return { opacity: 1 - Math.min(1, Math.max(0, distance) / bottom) }
  })

  return (
    <MaskedView
      style={styles.fill}
      maskElement={
        <View style={styles.fill}>
          <LinearGradient style={styles.top} colors={TOP}>
            <Animated.View style={stl(styles.opaque, topFill)} />
          </LinearGradient>
          <View style={styles.opaque} />
          <LinearGradient style={styles.bottom} colors={BOTTOM}>
            <Animated.View style={stl(styles.opaque, bottomFill)} />
          </LinearGradient>
        </View>
      }
    >
      <ScrollView
        style={styles.fill}
        forwardRef={connect}
        keyboardShouldPersistTaps='handled'
        onLayout={handleLayout}
        onContentSizeChange={handleContentSize}
      >
        {children}
      </ScrollView>
    </MaskedView>
  )
})

function TagScroll({ children }: PropsWithChildren) {
  if (IOS) return <MaskedScroll>{children}</MaskedScroll>

  const styles = memoStyles()
  // RN 0.72 直接把 fadingEdgeLength 传给原生 View，单位是物理像素。
  const length = PixelRatio.getPixelSizeForLayoutSize(
    Math.min(styles.top.height, styles.bottom.height)
  )
  return (
    <ScrollView style={styles.fill} fadingEdgeLength={length} keyboardShouldPersistTaps='handled'>
      {children}
    </ScrollView>
  )
}

export default observer(TagScroll)
