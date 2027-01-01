/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 *
 * 安卓实时背景毛玻璃，导航栈和 Portal 共用一个采样宿主。
 */
import { processColor, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { syncSystemStore, syncThemeStore } from '@utils/async'
import { DEFAULT_NODE_NAME } from '../hardware-texture-blur-view/ds'
import { isNativeBlurAvailable, NativeBlurLayer, NativeBlurRootView } from './native'

import type { PropsWithChildren } from 'react'
import type { SurfaceProps } from './types'

const available = isNativeBlurAvailable()
const styles = StyleSheet.create({
  host: { flex: 1 },
  clear: { backgroundColor: 'transparent' }
})

export function BlurHost({ children }: PropsWithChildren) {
  if (!available || !NativeBlurRootView) return <>{children}</>
  return (
    <NativeBlurRootView style={styles.host} name={DEFAULT_NODE_NAME}>
      {children}
    </NativeBlurRootView>
  )
}

export const BlurForeground = observer(function BlurForeground(
  props: Pick<SurfaceProps, 'style' | 'pointerEvents' | 'children'>
) {
  if (!available || !NativeBlurLayer || !syncSystemStore().setting.androidBlur) {
    return <View {...props} />
  }
  return <NativeBlurLayer {...props} blurNode={DEFAULT_NODE_NAME} radius={0} />
})

function ProgressBlur({ progress, children }: Pick<SurfaceProps, 'progress' | 'children'>) {
  const style = useAnimatedStyle(() => ({ opacity: progress?.value ?? 1 }))
  return (
    <Animated.View pointerEvents='none' style={[StyleSheet.absoluteFill, style]}>
      {children}
    </Animated.View>
  )
}

export const BlurView = observer(function BlurView({
  style,
  intensity = 100,
  tint = 'default',
  alwaysBlur,
  fallbackStyle,
  progress,
  children,
  pointerEvents
}: SurfaceProps) {
  const theme = syncThemeStore()
  const dark = tint === 'dark' || (tint === 'default' && theme.isDark)
  const backgroundColor = dark ? theme._colorPlain : theme.colorPlain
  const enabled = available && intensity > 0 && (alwaysBlur || syncSystemStore().setting.androidBlur)
  const fallbackBackground =
    StyleSheet.flatten(fallbackStyle)?.backgroundColor ?? backgroundColor
  const fallbackColor = Number(processColor(fallbackBackground) ?? 0)
  const overlayColor = tint === 'default' ? 0 : dark ? 0x5c181818 : 0x73fafafa
  const surface =
    enabled && NativeBlurLayer ? (
      <NativeBlurLayer
        style={[style, styles.clear]}
        pointerEvents={pointerEvents}
        blurNode={DEFAULT_NODE_NAME}
        radius={Math.min(16, intensity * 0.16)}
        fallbackColor={fallbackColor}
        overlayColor={overlayColor}
      >
        {children}
      </NativeBlurLayer>
    ) : (
      <View style={[style, fallbackStyle ?? { backgroundColor }]} pointerEvents={pointerEvents}>
        {children}
      </View>
    )
  return progress ? <ProgressBlur progress={progress}>{surface}</ProgressBlur> : surface
})
