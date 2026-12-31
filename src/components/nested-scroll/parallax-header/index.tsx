/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:48:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import { ImageBackground, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { styles } from './styles'

import type { Props } from './types'

function ParallaxHeader({ imageHeight, imageSource, blurRadius, headerOpacity, children }: Props) {
  const mask = useAnimatedStyle(() => ({ opacity: headerOpacity.value }))
  const profile = useAnimatedStyle(() => ({ opacity: 1 - headerOpacity.value }))
  const content = (
    <>
      <View style={styles.layer} />
      <Animated.View style={[styles.mask, mask]} />
      <Animated.View style={[styles.overflow, profile]}>{children}</Animated.View>
    </>
  )
  const style = [styles.container, { height: imageHeight }]
  return imageSource ? (
    <ImageBackground style={style} source={imageSource} blurRadius={blurRadius}>
      {content}
    </ImageBackground>
  ) : (
    <View style={style}>{content}</View>
  )
}

export default observer(ParallaxHeader)
