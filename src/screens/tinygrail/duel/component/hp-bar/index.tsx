/*
 * @Author: czy0729
 * @Date: 2026-12-20 04:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战血条
 */
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { stl } from '@utils'
import { isAnimationDisabled } from '@utils/animation'
import { useActive } from '@utils/hooks'
import { EASE_OUT, getRatio } from './utils'
import { memoStyles } from './styles'

import type { ViewStyle } from '@types'
import type { Props } from './types'

/** 血条：原生驱动缩放动画 + 扣血残影 + 清透高光 */
function HpBar({ hp, max, color, height = 6, shimmer = true, initialHp, style }: Props) {
  const styles = memoStyles()
  const active = useActive() && !isAnimationDisabled()
  const ratio = getRatio(hp, max)
  const initialRatio = initialHp === undefined ? ratio : getRatio(initialHp, max)
  const [trackWidth, setTrackWidth] = useState(0)
  const ratioRef = useRef(initialRatio)
  const hpAnim = useRef(new Animated.Value(initialRatio)).current
  const ghostAnim = useRef(new Animated.Value(initialRatio)).current
  const shimmerAnim = useRef(new Animated.Value(0)).current
  const hasHp = max > 0 && ratio > 0
  const low = max > 0 && ratio <= 0.25

  useEffect(() => {
    if (!active) {
      hpAnim.stopAnimation()
      ghostAnim.stopAnimation()
      hpAnim.setValue(ratio)
      ghostAnim.setValue(ratio)
      ratioRef.current = ratio
      return
    }

    const prevRatio = ratioRef.current
    ratioRef.current = ratio
    if (Math.abs(ratio - prevRatio) < 0.0001) return

    hpAnim.stopAnimation()
    ghostAnim.stopAnimation()
    ghostAnim.setValue(prevRatio)

    const animation =
      ratio < prevRatio
        ? Animated.parallel([
            Animated.timing(hpAnim, {
              toValue: ratio,
              duration: 380,
              easing: EASE_OUT,
              useNativeDriver: true
            }),
            Animated.sequence([
              Animated.delay(120),
              Animated.timing(ghostAnim, {
                toValue: ratio,
                duration: 620,
                easing: EASE_OUT,
                useNativeDriver: true
              })
            ])
          ])
        : Animated.parallel([
            Animated.timing(hpAnim, {
              toValue: ratio,
              duration: 460,
              easing: EASE_OUT,
              useNativeDriver: true
            }),
            Animated.timing(ghostAnim, {
              toValue: ratio,
              duration: 460,
              easing: EASE_OUT,
              useNativeDriver: true
            })
          ])
    animation.start()
    return () => {
      animation.stop()
      hpAnim.stopAnimation()
      ghostAnim.stopAnimation()
    }
  }, [active, ghostAnim, hpAnim, ratio])

  useEffect(() => {
    if (!active || !shimmer || !trackWidth || !hasHp) {
      shimmerAnim.stopAnimation()
      shimmerAnim.setValue(0)
      return
    }

    shimmerAnim.setValue(0)
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        }),
        Animated.delay(900),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1,
          useNativeDriver: true
        })
      ])
    )
    loop.start()
    return () => {
      loop.stop()
      shimmerAnim.stopAnimation()
      shimmerAnim.setValue(0)
    }
  }, [active, hasHp, shimmer, shimmerAnim, trackWidth])

  const maxWidth = Math.max(trackWidth, 1)
  const hpTranslateX = hpAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-maxWidth / 2, 0]
  })
  const ghostTranslateX = ghostAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-maxWidth / 2, 0]
  })
  const shimmerX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, maxWidth + 24]
  })
  const radius = height / 2

  return (
    <View
      style={stl(styles.wrap, style, {
        height,
        borderRadius: radius
      })}
      onLayout={event => {
        const width = event.nativeEvent.layout.width
        setTrackWidth(prev => (Math.abs(prev - width) > 0.5 ? width : prev))
      }}
    >
      <View
        style={stl(styles.track, {
          height,
          borderRadius: radius
        })}
      >
        {max > 0 && (
          <Animated.View
            pointerEvents='none'
            style={
              stl(styles.fill, {
                height,
                width: '100%',
                backgroundColor: color,
                opacity: 0.22,
                transform: [{ translateX: ghostTranslateX }, { scaleX: ghostAnim }]
              }) as Animated.WithAnimatedValue<ViewStyle>
            }
          />
        )}
        {max > 0 && (
          <Animated.View
            pointerEvents='none'
            style={
              stl(styles.fill, {
                height,
                width: '100%',
                backgroundColor: color,
                transform: [{ translateX: hpTranslateX }, { scaleX: hpAnim }]
              }) as Animated.WithAnimatedValue<ViewStyle>
            }
          >
            <LinearGradient
              style={styles.gloss}
              colors={[
                'rgba(255, 255, 255, 0.38)',
                'rgba(255, 255, 255, 0.04)',
                'rgba(0, 0, 0, 0.16)'
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
            {shimmer && (
              <Animated.View
                style={
                  stl(styles.shimmer, {
                    height,
                    transform: [{ translateX: shimmerX }]
                  }) as Animated.WithAnimatedValue<ViewStyle>
                }
              />
            )}
          </Animated.View>
        )}
      </View>
      {low && (
        <View
          pointerEvents='none'
          style={stl(styles.lowRing, {
            borderRadius: radius + 1
          })}
        />
      )}
    </View>
  )
}

export default observer(HpBar)
