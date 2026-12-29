/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Iconfont } from '@components/iconfont'
import { Text } from '@components/text-v2'
import { Touchable } from '@components/touchable'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { pressTab } from '@src/navigations/tab-bar/press'
import { usePressMotion } from '../press'
import { memoStyles } from '../styles'
import { styles as barStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { ItemProps } from './types'

export const Item = observer(
  ({
    navigation,
    route,
    tab,
    index,
    count,
    selected,
    layout,
    active,
    animate,
    reveal,
    measure
  }: ItemProps) => {
    const { cell, horizontal, single, height, pill, fontSize, lineHeight } = layout
    const styles = memoStyles()
    const { color } = selected ? styles.active : styles.inactive
    const { onPressIn, onPressOut, iconStyle, pressStyle } = usePressMotion(active)
    const [focused, setFocused] = useState(false)
    const lift = useSharedValue(0)
    const previous = useRef({ selected, layout, count })
    useLayoutEffect(() => {
      const changed =
        previous.current.selected !== selected &&
        previous.current.layout === layout &&
        previous.current.count === count
      previous.current = { selected, layout, count }
      if (!animate || !changed) lift.value = 0
      else if (selected) {
        lift.value = withSequence(
          withTiming(-2, { duration: 80, easing: Easing.bezier(0.2, 0, 0, 1) }),
          withTiming(0, { duration: 120, easing: Easing.bezier(0.16, 1, 0.3, 1) })
        )
      } else lift.value = withTiming(0, { duration: 80 })
      return () => cancelAnimation(lift)
    }, [selected, animate, lift, layout, count])
    const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }))
    const handlePress = useStableFn(() => pressTab(navigation, route, selected))
    const handleFocus = useStableFn(() => {
      setFocused(true)
      reveal(index)
    })
    const handleBlur = useStableFn(() => setFocused(false))
    const handleLayout = useStableFn((event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout
      measure(index, x + width / 2)
    })
    return (
      <View key={`${cell}:${count}`} onLayout={handleLayout}>
        <Touchable
          style={stl(barStyles.cell, horizontal && barStyles.horizontal, {
            width: cell,
            height: single || horizontal ? 48 : height - 8
          })}
          accessibilityRole='tab'
          accessibilityLabel={`${tab.label}，第 ${index + 1} 项，共 ${count} 项`}
          accessibilityState={{ selected }}
          withoutFeedback
          delay={false}
          hitSlop={0}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={handlePress}
        >
          <Animated.View
            pointerEvents='none'
            style={stl(
              barStyles.pill,
              horizontal && barStyles.wide,
              single && barStyles.single,
              { width: pill, left: (cell - pill) / 2 },
              styles.press,
              pressStyle
            )}
          />
          <Animated.View
            style={stl(barStyles.frame, !horizontal && !single && barStyles.stacked, liftStyle)}
          >
            <Animated.View style={iconStyle}>
              <Iconfont
                name={tab.icon}
                size={(tab.size || 24) - _.fontSizeAdjust - _.device(0, _.padIncrease)}
                color={color}
              />
            </Animated.View>
          </Animated.View>
          {!single && (
            <Text
              style={!horizontal && barStyles.label}
              overrideStyle={{ color, fontSize, lineHeight, fontWeight: '500' }}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          )}
          {focused && <View style={styles.focus} pointerEvents='none' />}
        </Touchable>
      </View>
    )
  }
)
