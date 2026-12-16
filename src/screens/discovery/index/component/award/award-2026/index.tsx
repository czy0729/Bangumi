/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { Popover } from '@_'
import {
  TEXT_MENU_DISCUSS,
  TEXT_MENU_ENTER,
  TEXT_MENU_EXTERNAL_BROWSER
} from '@constants/text'
import { getWrappedUri, WRAPPED_YEAR } from '@_/wrapped/wrapped-2026'
import { _, userStore } from '@stores'
import { open } from '@utils'
import { useActive, useNavigation, useStableFn } from '@utils/hooks'
import WrappedLogo from './logo'
import {
  LOGO_HEIGHT,
  LOGO_WIDTH,
  SIGNAL_CENTER_X,
  SIGNAL_CENTER_Y,
  SIGNAL_STROKE,
  styles
} from './styles'

import type { ViewInstance } from 'react-native'

/** 网页 .landing-mark 信号弧线半径比例 */
const SIGNAL_RATIOS = [0.1028, 0.1939, 0.2967, 0.4125, 0.539, 0.6785, 0.831]

/** 信号弧线颜色交替 */
const SIGNAL_COLORS = ['#f09199', '#0c9e95']

/** 信号弧线静态透明度 */
const SIGNAL_MIN_OPACITY = 0.22

/** 信号弧线动画固定周期 (ms) */
const SIGNAL_DURATION = 3000

/** 背景渐变 */
const BACKGROUND_COLORS = ['#221a2e', '#181420', '#121019']

/** 蒙层渐变 */
const OVERLAY_COLORS = ['rgba(255, 255, 255, 0.04)', 'rgba(0, 0, 0, 0.12)']

/** 菜单项 */
const DATA = [TEXT_MENU_ENTER, TEXT_MENU_EXTERNAL_BROWSER, TEXT_MENU_DISCUSS] as const

/** 参与讨论帖子 ID */
const TOPIC_ID = 'group/478218'

/** 信号弧线路径 (顶部半圆弧, 180°), 外围预留描边空间避免被视口裁剪 */
function getArcPath(radius: number, padding: number) {
  return `M ${padding} ${radius + padding} A ${radius} ${radius} 0 0 1 ${radius * 2 + padding} ${
    radius + padding
  }`
}

function Award2026() {
  const navigation = useNavigation()
  const active = useActive()

  const [reduceMotion, setReduceMotion] = useState(false)
  const [visible, setVisible] = useState(true)

  const rootRef = useRef<ViewInstance>(null)
  const progress = useRef(new Animated.Value(0)).current

  const isAnimating = active && visible && !reduceMotion

  useEffect(() => {
    let mounted = true
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (mounted) setReduceMotion(value)
    })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)

    return () => {
      mounted = false
      subscription.remove()
    }
  }, [])

  /** 自身是否在屏幕可视范围内 */
  useEffect(() => {
    if (!active) return

    let mounted = true
    const checkVisible = () => {
      rootRef.current?.measureInWindow((x, y, width, height) => {
        if (!mounted) return
        const nextVisible =
          x + width > 0 && x < _.window.width && y + height > 0 && y < _.window.height
        setVisible(prev => (prev === nextVisible ? prev : nextVisible))
      })
    }
    checkVisible()
    const timer = setInterval(checkVisible, 400)

    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [active])

  useEffect(() => {
    if (!isAnimating) return

    progress.setValue(0)
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: SIGNAL_DURATION,
        easing: Easing.linear,
        useNativeDriver: true
      })
    )
    animation.start()

    return () => animation.stop()
  }, [isAnimating, progress])

  /** 所有环共用一条固定 3s 时间轴, 仅按网页延迟做相位偏移 */
  const signalOpacities = useMemo(
    () =>
      SIGNAL_RATIOS.map((_, index) => {
        const shift = (600 + index * 150) / SIGNAL_DURATION
        return progress.interpolate({
          inputRange: [0, shift, shift + 0.1, shift + 0.3, 1],
          outputRange: [
            SIGNAL_MIN_OPACITY,
            SIGNAL_MIN_OPACITY,
            1,
            SIGNAL_MIN_OPACITY,
            SIGNAL_MIN_OPACITY
          ],
          extrapolate: 'clamp'
        })
      }),
    [progress]
  )

  const handleSelect = useStableFn((title?: string) => {
    const uri = getWrappedUri(userStore.myId)
    if (title === TEXT_MENU_ENTER) {
      navigation.push('Award', { uri })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER) {
      open(uri)
      return
    }
    if (title === TEXT_MENU_DISCUSS) {
      navigation.push('Topic', { topicId: TOPIC_ID })
    }
  })

  return (
    <View ref={rootRef} style={styles.container} collapsable={false}>
      <Popover data={DATA} onSelect={handleSelect}>
        <View style={styles.card}>
          <View style={styles.item}>
            <LinearGradient style={styles.background} colors={BACKGROUND_COLORS} />
            <LinearGradient
              style={StyleSheet.absoluteFill}
              pointerEvents='none'
              colors={OVERLAY_COLORS}
            />

            <View style={styles.content}>
              <View style={styles.signals} pointerEvents='none'>
                {SIGNAL_RATIOS.map((ratio, index) => {
                  const radius = ratio * LOGO_WIDTH
                  const padding = SIGNAL_STROKE
                  const size = radius * 2 + padding * 2
                  return (
                    <Animated.View
                      key={ratio}
                      style={[
                        styles.signal,
                        {
                          left: SIGNAL_CENTER_X - radius - padding,
                          top: SIGNAL_CENTER_Y - radius - padding,
                          width: size,
                          height: size,
                          opacity: reduceMotion
                            ? 1 - index * 0.13
                            : isAnimating
                            ? signalOpacities[index]
                            : SIGNAL_MIN_OPACITY
                        }
                      ]}
                    >
                      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                        <Path
                          d={getArcPath(radius, padding)}
                          fill='none'
                          stroke={SIGNAL_COLORS[index % SIGNAL_COLORS.length]}
                          strokeWidth={SIGNAL_STROKE}
                        />
                      </Svg>
                    </Animated.View>
                  )
                })}
              </View>

              <View style={styles.titleBlock}>
                <Text overrideStyle={styles.year} numberOfLines={1}>
                  {WRAPPED_YEAR}
                </Text>
                <Text overrideStyle={styles.title} numberOfLines={1}>
                  社区年鉴
                </Text>
              </View>

              <View style={styles.mark}>
                <WrappedLogo width={LOGO_WIDTH} height={LOGO_HEIGHT} />
              </View>
            </View>
          </View>
        </View>
      </Popover>
    </View>
  )
}

export default observer(Award2026)
