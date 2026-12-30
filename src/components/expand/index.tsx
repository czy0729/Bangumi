/*
 * @Author: czy0729
 * @Date: 2019-05-09 16:49:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Component } from '../component'
import { Iconfont } from '../iconfont'
import { LinearGradient } from '../linear-gradient'
import { Touchable } from '../touchable'
import { useExpand } from './hooks'
import { styles } from './styles'

import type { Props as ExpandProps } from './types'
export type { ExpandProps }

/** 收缩与展开框 */
export const Expand = observer(
  ({
    style,
    moreStyle,
    iconColor,
    ratio = 1,
    linearGradient = true,
    linearGradientColor = _.colorPlainRaw,
    mode,
    onExpand,
    onPress,
    children
  }: ExpandProps) => {
    const limit = Math.max(1, _.r(Math.floor(_.__contentWidth__ * 0.618)) * ratio)
    const {
      phase,
      collapsed,
      showOverlay,
      measuring,
      measureKey,
      full,
      containerStyle,
      maskStyle,
      arrowStyle,
      handleLayout,
      handlePress
    } = useExpand(limit, { mode, children, onExpand, onPress })
    const linearGradientColorKey = linearGradientColor.join()
    const gradientColors = useMemo(
      () => [
        `rgba(${linearGradientColorKey}, 0)`,
        `rgba(${linearGradientColorKey}, 0.24)`,
        `rgba(${linearGradientColorKey}, 0.78)`,
        `rgba(${linearGradientColorKey}, 1)`
      ],
      [linearGradientColorKey]
    )

    return (
      <Component id='component-expand'>
        <Animated.View style={stl(phase !== 'expanded' && styles.container, containerStyle, style)}>
          <View
            key={measureKey}
            style={measuring ? styles.measure : styles.layout}
            onLayout={phase === 'expanded' ? undefined : handleLayout}
          >
            {typeof children === 'function' ? children(full) : children}
          </View>

          {showOverlay && (
            <View
              style={stl(styles.overlay, { height: limit })}
              pointerEvents={collapsed ? 'box-none' : 'none'}
            >
              {linearGradient && (
                <Animated.View style={stl(styles.linear, maskStyle)} pointerEvents='none'>
                  <LinearGradient style={styles.fill} colors={gradientColors} />
                </Animated.View>
              )}
              <Animated.View style={stl(styles.more, moreStyle, arrowStyle)}>
                <Touchable
                  style={styles.touch}
                  accessibilityRole={onPress ? 'link' : 'button'}
                  accessibilityLabel={onPress ? '查看详情' : '展开更多'}
                  disabled={!collapsed}
                  onPress={handlePress}
                >
                  <Iconfont
                    name='md-keyboard-arrow-down'
                    color={iconColor}
                    size={_.device(24, 32)}
                  />
                </Touchable>
              </Animated.View>
            </View>
          )}
        </Animated.View>
      </Component>
    )
  }
)

export default Expand
