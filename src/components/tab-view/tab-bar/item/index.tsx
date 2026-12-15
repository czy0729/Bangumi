/*
 * @Author: czy0729
 * @Date: 2026-11-21 03:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:20:01
 */
import { memo, useMemo } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import useLatestCallback from 'use-latest-callback'
import { useStableValue } from '@utils/hooks'
import TabBarItemLabel from '../label'
import PlatformPressable from '../pressable'
import { styles } from './styles'

import type { ReactNode } from 'react'
import type {
  LayoutChangeEvent,
  PressableAndroidRippleConfig,
  StyleProp,
  TextStyle,
  ViewStyle
} from 'react-native'
import type { NavigationState, Route, Scene } from '../../types'

export type Props<T extends Route> = {
  position: Animated.AnimatedInterpolation<number>
  route: T
  navigationState: NavigationState<T>
  activeColor?: string
  inactiveColor?: string
  pressColor?: string
  pressOpacity?: number
  getLabelText: (scene: Scene<T>) => string | undefined
  getAccessible: (scene: Scene<T>) => boolean | undefined
  getAccessibilityLabel: (scene: Scene<T>) => string | undefined
  getTestID: (scene: Scene<T>) => string | undefined
  renderLabel?: (scene: { route: T; focused: boolean; color: string }) => ReactNode
  renderIcon?: (scene: { route: T; focused: boolean; color: string }) => ReactNode
  renderBadge?: (scene: Scene<T>) => ReactNode
  onLayout?: (event: LayoutChangeEvent) => void
  onPress: () => void
  onLongPress: () => void
  defaultTabWidth?: number
  labelStyle?: StyleProp<TextStyle>
  style: StyleProp<ViewStyle>
  android_ripple?: PressableAndroidRippleConfig
}

const DEFAULT_ACTIVE_COLOR = 'rgba(255, 255, 255, 1)'
const DEFAULT_INACTIVE_COLOR = 'rgba(255, 255, 255, 0.7)'
const DEFAULT_ANDROID_RIPPLE = { borderless: true }

const getActiveOpacity = (
  position: Animated.AnimatedInterpolation<number>,
  routesLength: number,
  tabIndex: number
) => {
  if (routesLength > 1) {
    const inputRange = Array.from({ length: routesLength }, (_, i) => i)

    return position.interpolate({
      inputRange,
      outputRange: inputRange.map(i => (i === tabIndex ? 1 : 0))
    })
  } else {
    return 1
  }
}

const getInactiveOpacity = (
  position: Animated.AnimatedInterpolation<number>,
  routesLength: number,
  tabIndex: number
) => {
  if (routesLength > 1) {
    const inputRange = Array.from({ length: routesLength }, (_, i) => i)

    return position.interpolate({
      inputRange,
      outputRange: inputRange.map((i: number) => (i === tabIndex ? 0 : 1))
    })
  } else {
    return 0
  }
}

type TabBarItemInternalProps<T extends Route> = Omit<
  Props<T>,
  'navigationState' | 'getAccessibilityLabel' | 'getLabelText' | 'getTestID' | 'getAccessible'
> & {
  isFocused: boolean
  index: number
  routesLength: number
  accessibilityLabel?: string
  label?: string
  testID?: string
  accessible?: boolean
}

const TabBarItemInternal = <T extends Route>({
  accessibilityLabel,
  accessible,
  label: labelText,
  testID,
  onLongPress,
  onPress,
  isFocused,
  position,
  route,
  style,
  inactiveColor: inactiveColorCustom,
  activeColor: activeColorCustom,
  labelStyle,
  onLayout,
  index: tabIndex,
  pressColor,
  pressOpacity,
  renderBadge,
  renderIcon,
  defaultTabWidth,
  routesLength,
  renderLabel: renderLabelCustom,
  android_ripple = DEFAULT_ANDROID_RIPPLE
}: TabBarItemInternalProps<T>) => {
  const labelColorFromStyle = StyleSheet.flatten(labelStyle || {}).color

  const activeColor =
    activeColorCustom !== undefined
      ? activeColorCustom
      : typeof labelColorFromStyle === 'string'
      ? labelColorFromStyle
      : DEFAULT_ACTIVE_COLOR
  const inactiveColor =
    inactiveColorCustom !== undefined
      ? inactiveColorCustom
      : typeof labelColorFromStyle === 'string'
      ? labelColorFromStyle
      : DEFAULT_INACTIVE_COLOR

  // 插值节点只随 position / 数量 / 序号变化, 聚焦切换时复用避免重复挂载 Animated 子节点
  const activeOpacity = useMemo(
    () => getActiveOpacity(position, routesLength, tabIndex),
    [position, routesLength, tabIndex]
  )
  const inactiveOpacity = useMemo(
    () => getInactiveOpacity(position, routesLength, tabIndex),
    [position, routesLength, tabIndex]
  )

  let icon: ReactNode | null = null
  let label: ReactNode | null = null

  if (renderIcon) {
    const activeIcon = renderIcon({
      route,
      focused: true,
      color: activeColor
    })
    const inactiveIcon = renderIcon({
      route,
      focused: false,
      color: inactiveColor
    })

    if (inactiveIcon != null && activeIcon != null) {
      icon = (
        <View style={styles.icon}>
          <Animated.View style={{ opacity: inactiveOpacity }}>{inactiveIcon}</Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: activeOpacity }]}>
            {activeIcon}
          </Animated.View>
        </View>
      )
    }
  }

  const renderLabel = renderLabelCustom
    ? renderLabelCustom
    : (labelProps: { color: string }) => (
        <TabBarItemLabel {...labelProps} icon={icon} label={labelText} labelStyle={labelStyle} />
      )

  if (renderLabel) {
    const activeLabel = renderLabel({
      route,
      focused: true,
      color: activeColor
    })
    const inactiveLabel = renderLabel({
      route,
      focused: false,
      color: inactiveColor
    })

    label = (
      <View>
        <Animated.View style={{ opacity: inactiveOpacity }}>{inactiveLabel}</Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: activeOpacity }]}>
          {activeLabel}
        </Animated.View>
      </View>
    )
  }

  const tabStyle = StyleSheet.flatten(style)
  const isWidthSet = tabStyle?.width !== undefined

  const tabContainerStyle: ViewStyle | null = isWidthSet ? null : { width: defaultTabWidth }

  const accessibilityState = useStableValue({ selected: isFocused })
  const accessibilityStates = useStableValue(isFocused ? ['selected'] : [])
  const pressableStyle = useStableValue([styles.pressable, tabContainerStyle])

  const scene = { route }

  accessibilityLabel = typeof accessibilityLabel !== 'undefined' ? accessibilityLabel : labelText

  const badge = renderBadge ? renderBadge(scene) : null

  return (
    <PlatformPressable
      android_ripple={android_ripple}
      testID={testID}
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole='tab'
      accessibilityState={accessibilityState}
      // @ts-ignore: this is to support older React Native versions
      accessibilityStates={accessibilityStates}
      pressColor={pressColor}
      pressOpacity={pressOpacity}
      delayPressIn={0}
      onLayout={onLayout}
      onPress={onPress}
      onLongPress={onLongPress}
      style={pressableStyle}
    >
      <View
        // pointerEvents="none"
        style={[styles.item, tabStyle]}
      >
        {icon}
        {label}
        {badge != null ? <View style={styles.badge}>{badge}</View> : null}
      </View>
    </PlatformPressable>
  )
}

const MemoizedTabBarItemInternal = memo(TabBarItemInternal) as typeof TabBarItemInternal

export default function TabBarItem<T extends Route>(props: Props<T>) {
  const {
    onPress,
    onLongPress,
    onLayout,
    navigationState,
    route,
    getAccessibilityLabel,
    getLabelText,
    getTestID,
    getAccessible,
    ...rest
  } = props
  const onPressLatest = useLatestCallback(onPress)
  const onLongPressLatest = useLatestCallback(onLongPress)
  const onLayoutLatest = useLatestCallback(onLayout ? onLayout : () => {})

  const tabIndex = navigationState.routes.indexOf(route)

  const scene = { route }

  const accessibilityLabel = getAccessibilityLabel(scene)
  const label = getLabelText(scene)
  const testID = getTestID(scene)
  const accessible = getAccessible(scene)

  return (
    <MemoizedTabBarItemInternal
      {...rest}
      onPress={onPressLatest}
      onLayout={onLayoutLatest}
      onLongPress={onLongPressLatest}
      isFocused={navigationState.index === tabIndex}
      route={route}
      index={tabIndex}
      routesLength={navigationState.routes.length}
      accessibilityLabel={accessibilityLabel}
      label={label}
      testID={testID}
      accessible={accessible}
    />
  )
}
