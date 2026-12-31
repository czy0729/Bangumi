/*
 * @Author: czy0729
 * @Date: 2024-11-04 17:47:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:12:00
 *
 * 固定把手与面板滚动容器
 */
import { useCallback } from 'react'
import { ScrollView, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useScrollViewOffset
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { SCROLL_VIEW_RESET_PROPS } from '@constants'
import { useScrollLock, useScrollViewRef } from '../../scroll-view/hooks'
import { useSheetPan } from './hooks'
import { memoStyles } from './styles'

import type { ScrollViewInstance } from '@types'
import type { ScrollProps } from '../types'

const SheetList = observer(
  ({ motion, natural, forwardRef, contentContainerStyle, onScroll, children }: ScrollProps) => {
    const styles = memoStyles()
    const animatedRef = useAnimatedRef<ScrollViewInstance>()
    const scrollY = useScrollViewOffset(animatedRef)
    const { gesture, locked } = useSheetPan(motion, scrollY, animatedRef)
    const { ref } = useScrollViewRef({ forwardRef })
    const connect = useCallback(
      (node: ScrollViewInstance | null) => {
        animatedRef(node)
        ref(node)
      },
      [animatedRef, ref]
    )
    const { handleScroll, handleScrollBeginDrag, handleScrollEndDrag, handleMomentumScrollEnd } =
      useScrollLock({ onScroll })

    useAnimatedReaction(
      () => (locked.value ? scrollY.value : 0),
      offset => {
        if (offset > 0) scrollTo(animatedRef, 0, 0, false)
      }
    )

    return (
      <GestureDetector gesture={gesture}>
        <ScrollView
          ref={connect}
          style={stl(styles.scroll, natural ? styles.natural : styles.fill)}
          contentContainerStyle={stl(styles.container, contentContainerStyle)}
          bounces={false}
          scrollIndicatorInsets={{ right: 1 }}
          scrollEventThrottle={16}
          onScroll={handleScroll}
          onScrollBeginDrag={handleScrollBeginDrag}
          onScrollEndDrag={handleScrollEndDrag}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          {...SCROLL_VIEW_RESET_PROPS}
        >
          {children}
        </ScrollView>
      </GestureDetector>
    )
  }
)

function Scroll(props: ScrollProps) {
  const { motion, scrollEnabled, natural, contentContainerStyle, children } = props
  const { gesture } = useSheetPan(motion)
  const styles = memoStyles()

  return (
    <>
      <GestureDetector gesture={gesture}>
        <View style={styles.handle} accessible={false}>
          <View style={styles.indicator} />
        </View>
      </GestureDetector>
      {scrollEnabled ? (
        <SheetList {...props} />
      ) : (
        <View
          style={stl(styles.view, natural ? styles.natural : styles.fill, contentContainerStyle)}
        >
          {children}
        </View>
      )}
    </>
  )
}

export default observer(Scroll)
