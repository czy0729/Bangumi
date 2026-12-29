/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Component } from '@components/component'
import { Iconfont } from '@components/iconfont'
import { Text } from '@components/text-v2'
import { Touchable } from '@components/touchable'
import { _ } from '@stores'
import { stl } from '@utils'
import { useActive, useInsets, useStableFn } from '@utils/hooks'
import { ToolbarContext } from '../context'
import { usePressMotion } from '../press'
import { memoStyles } from '../styles'
import { toolbarGeometry } from '../utils'
import { styles as toolbarStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { ButtonProps, LogoProps, Props } from './types'

export const ToolbarButton = observer(
  ({ name, size = 22, label, unread, children, onPress }: ButtonProps) => {
    const styles = memoStyles()
    const { onPressIn, onPressOut, iconStyle, pressStyle } = usePressMotion(useActive(), true)
    return (
      <Touchable
        style={toolbarStyles.button}
        accessibilityLabel={label}
        accessibilityRole='button'
        withoutFeedback
        hitSlop={0}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <Animated.View
          style={stl(toolbarStyles.back, styles.press, pressStyle)}
          pointerEvents='none'
        />
        <Animated.View style={iconStyle} pointerEvents='none'>
          {name && <Iconfont name={name} size={size} color={styles.title.color} />}
          {children}
        </Animated.View>
        {unread && <View style={styles.dot} pointerEvents='none' />}
      </Touchable>
    )
  }
)

export const ToolbarLogo = observer(
  ({ width, status, onPress, onLongPress, onStatusPress }: LogoProps) => {
    const logo = width - (status ? 48 : 0)
    const styles = memoStyles()
    return (
      <View style={toolbarStyles.row}>
        <Touchable
          style={stl(toolbarStyles.logo, { width: logo })}
          hitSlop={0}
          accessibilityLabel='Bangumi'
          accessibilityRole='button'
          onPress={onPress}
          onLongPress={onLongPress}
        >
          {logo < 80 ? (
            <Text
              overrideStyle={{ ...styles.title, fontSize: 16, lineHeight: 20, fontWeight: '600' }}
            >
              bgm
            </Text>
          ) : (
            <Iconfont
              name='bgm'
              size={
                Math.min(22, Math.floor(logo / 5)) - _.fontSizeAdjust - _.device(0, _.padIncrease)
              }
              color={styles.title.color}
            />
          )}
        </Touchable>
        {!!status && (
          <ToolbarButton label='服务状态' onPress={onStatusPress}>
            {status}
          </ToolbarButton>
        )}
      </View>
    )
  }
)

export const Toolbar = observer(({ left, right, children }: Props) => {
  const { headerHeight, statusBarHeight, left: insetLeft, right: insetRight } = useInsets()
  const [width, setWidth] = useState(0)
  const [leftWidth, setLeft] = useState(0)
  const [rightWidth, setRight] = useState(0)
  const onLayout = useStableFn((e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width))
  const onLeft = useStableFn((e: LayoutChangeEvent) => setLeft(e.nativeEvent.layout.width))
  const onRight = useStableFn((e: LayoutChangeEvent) => setRight(e.nativeEvent.layout.width))
  const { margin, content, center, start } = toolbarGeometry(width, leftWidth, rightWidth)
  const styles = memoStyles()
  return (
    <Component id='component-main-toolbar'>
      <ToolbarContext.Provider value>
        <View
          style={stl(toolbarStyles.host, {
            height: headerHeight,
            paddingTop: statusBarHeight,
            left: insetLeft,
            right: insetRight
          })}
          onLayout={onLayout}
        >
          <ScrollView
            horizontal
            style={toolbarStyles.viewport}
            scrollEnabled={content > width}
            showsHorizontalScrollIndicator={false}
          >
            <View style={stl(toolbarStyles.row, { width: content, opacity: width ? 1 : 0 })}>
              <View style={stl(toolbarStyles.group, { left: margin })} onLayout={onLeft}>
                {leftWidth > 0 && (
                  <View style={stl(toolbarStyles.back, styles.group)} pointerEvents='none' />
                )}
                {left}
              </View>
              <View style={stl(toolbarStyles.center, { left: start })}>{children(center)}</View>
              <View style={stl(toolbarStyles.group, { right: margin })} onLayout={onRight}>
                {rightWidth > 0 && (
                  <View style={stl(toolbarStyles.back, styles.group)} pointerEvents='none' />
                )}
                {right}
              </View>
            </View>
          </ScrollView>
        </View>
      </ToolbarContext.Provider>
    </Component>
  )
})
