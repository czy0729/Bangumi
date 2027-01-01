/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 *
 * 实时背景毛玻璃，iOS 弹窗随进度调整模糊强度。
 */
import Animated, { useAnimatedProps } from 'react-native-reanimated'
import { BlurView as ExpoBlurView } from 'expo-blur'
import { IOS } from '@constants/env'

import type { ComponentProps, PropsWithChildren } from 'react'
import type { SurfaceProps } from './types'

export { View as BlurForeground } from 'react-native'

const AnimatedBlur = Animated.createAnimatedComponent(ExpoBlurView)

export function BlurHost({ children }: PropsWithChildren) {
  return <>{children}</>
}

type ExpoProps = ComponentProps<typeof ExpoBlurView>

function ProgressBlur({
  progress,
  intensity = 100,
  ...props
}: ExpoProps & Pick<SurfaceProps, 'progress'>) {
  const animatedProps = useAnimatedProps(() => ({ intensity: (progress?.value ?? 1) * intensity }))
  return <AnimatedBlur {...props} animatedProps={animatedProps} />
}

export function BlurView({
  alwaysBlur: _alwaysBlur,
  fallbackStyle: _fallbackStyle,
  progress,
  ...props
}: SurfaceProps) {
  const surface = props as ExpoProps
  if (IOS && progress) return <ProgressBlur {...surface} progress={progress} />
  return <ExpoBlurView {...surface} />
}
