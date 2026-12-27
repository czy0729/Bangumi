/*
 * @Author: czy0729
 * @Date: 2024-03-13 22:34:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:57:08
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import MaskedViewBase from '@react-native-masked-view/masked-view'
import { LinearGradient } from '@components'
import { BlurViewBottomTab, BlurViewRoot } from '@_'
import { StatusBarPlaceholder } from '@_/base/status-bar-placeholder'
import { systemStore, useStore } from '@stores'
import { stl } from '@utils'
import { IOS, WEB } from '@constants'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import Assets from '../assets'
import Auth from '../auth'
import { useRingAnimation } from '../auth/hooks'
import { heroGradient, memoStyles } from './styles'

import type { ComponentType, PropsWithChildren, ReactElement } from 'react'
import type { ViewProps } from 'react-native'
import type { Ctx } from '../../types'

const MaskedView = MaskedViewBase as unknown as ComponentType<
  PropsWithChildren<ViewProps & { maskElement: ReactElement }>
>

function Scroll({ children }: PropsWithChildren) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const gradient = heroGradient()
  const { ring, allowed, breath, meteors, onCoverLayout } = useRingAnimation(
    systemStore.setting.tinygrailRingAnimation
  )

  const backdrop = (
    <LinearGradient {...gradient} style={styles.backdrop} pointerEvents='none' accessible={false} />
  )

  const elScroll = (
    <View style={styles.container}>
      {IOS && backdrop}
      <TinygrailScrollView style={styles.transparent} onRefresh={$.refresh}>
        <View style={styles.cover} onLayout={onCoverLayout}>
          {!IOS && backdrop}
          {allowed && (
            <View style={styles.backdrop} pointerEvents='none' accessible={false}>
              {!WEB && (
                <Animated.View style={stl(styles.breath, breath)}>
                  <MaskedView
                    style={styles.backdrop}
                    maskElement={
                      <View style={styles.backdrop}>
                        <View style={styles.maskSolid} />
                        <LinearGradient
                          style={styles.maskFade}
                          colors={['#000000', '#000000d7', '#00000080', '#00000028', '#00000000']}
                          hue={false}
                        />
                      </View>
                    }
                  >
                    <LinearGradient {...gradient} locations={[0, 0.22, 1]} style={styles.backdrop} />
                  </MaskedView>
                </Animated.View>
              )}
              {meteors.map((meteor, index) => (
                <Animated.View key={index ? 'companion' : 'meteor'} style={stl(styles.meteor, meteor)}>
                  <Svg width={128} height={12} viewBox='-64 -6 128 12'>
                    <G fill={styles.trail.color}>
                      <Path d='M0 -1L64 0 0 1Z' opacity={0.4} />
                      <Path d='M0 -0.8L32 0 0 0.8Z' />
                      <Circle r={5} opacity={0.15} />
                      <Circle r={2} />
                      <Circle r={1} fill='#fff' />
                    </G>
                  </Svg>
                </Animated.View>
              ))}
            </View>
          )}
          <StatusBarPlaceholder />
          <View style={styles.content}>
            <Auth ring={ring} />
            <Assets />
          </View>
        </View>
        <View style={styles.surface}>
          <View style={styles.pageBackground} pointerEvents='none' />
          <View style={styles.body}>{children}</View>
        </View>
      </TinygrailScrollView>
    </View>
  )
  if (!$.params.fromBottomTab) return elScroll

  return (
    <BlurViewRoot>
      {elScroll}
      <BlurViewBottomTab />
    </BlurViewRoot>
  )
}

export default observer(Scroll)
