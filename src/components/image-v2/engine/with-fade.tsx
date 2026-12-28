/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 原生图片首次显示渐显
 */
import { memo, useRef, useState } from 'react'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { IMAGE_FADE_DURATION } from '../../image/ds'

import type { ComponentType } from 'react'
import type { EngineProps } from '../types'

export function withFade(NativeImage: ComponentType<EngineProps>) {
  function FadeImage(props: EngineProps) {
    const started = useRef(false)
    const opacity = useSharedValue(0)
    const animation = useAnimatedStyle(() => ({ opacity: opacity.value }))
    const container = props.containerStyle
    const handleLoad = useStableFn((event: Parameters<EngineProps['onLoad']>[0]) => {
      if (!started.current) {
        started.current = true
        opacity.value = withTiming(1, { duration: IMAGE_FADE_DURATION, easing: Easing.linear })
      }
      props.onLoad(event)
    })

    return (
      <Animated.View style={stl(_.flatten(container)?.width === 'auto' && container, animation)}>
        <NativeImage {...props} onLoad={handleLoad} />
      </Animated.View>
    )
  }

  return memo(function Engine(props: EngineProps) {
    const [fade] = useState(props.fade)
    return fade ? <FadeImage {...props} /> : <NativeImage {...props} />
  })
}
