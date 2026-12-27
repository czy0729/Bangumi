/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 居中弹窗材质与前景
 */
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { BlurView as ExpoBlurView } from 'expo-blur'
import { syncSystemStore, syncThemeStore } from '@utils/async'
import { IOS } from '@constants/env'
import { BLURVIEW_TINT_DARK, BLURVIEW_TINT_LIGHT } from '../../blur-view/ds'
import { memoStyles } from './styles'

import type { Props } from './types'

const _ = syncThemeStore()
const systemStore = syncSystemStore()
const AnimatedBlur = Animated.createAnimatedComponent(ExpoBlurView)

function BlurView({ style, motion, children }: Props) {
  const styles = memoStyles()
  const blur = !!motion && systemStore.blurModal
  const mask = motion?.mask
  const foreground = motion?.foreground
  const materialStyle = useAnimatedStyle(() => ({ opacity: mask?.value ?? 1 }))
  const foregroundStyle = useAnimatedStyle(() => ({ opacity: foreground?.value ?? 1 }))
  const animateBlur = IOS && blur
  const blurProps = useAnimatedProps(() => ({
    intensity: animateBlur && mask ? mask.value * 100 : 0
  }))

  if (!motion) return <View style={[style, styles.view]}>{children}</View>

  const { backgroundColor, ...card } = StyleSheet.flatten(
    blur ? [styles.blurView, style] : [style, styles.view]
  )
  const tint = _.select(BLURVIEW_TINT_LIGHT, BLURVIEW_TINT_DARK)
  return (
    <View style={card}>
      <Animated.View
        pointerEvents='none'
        style={[StyleSheet.absoluteFill, { backgroundColor }, materialStyle]}
      >
        {blur && !IOS && (
          <ExpoBlurView style={StyleSheet.absoluteFill} tint={tint} intensity={100} />
        )}
      </Animated.View>
      {blur && IOS && (
        <AnimatedBlur
          pointerEvents='none'
          style={StyleSheet.absoluteFill}
          tint={tint}
          animatedProps={blurProps}
        />
      )}
      <Animated.View style={foregroundStyle}>{children}</Animated.View>
    </View>
  )
}

export default observer(BlurView)
