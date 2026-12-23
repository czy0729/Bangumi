/*
 * @Author: czy0729
 * @Date: 2024-03-13 22:34:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:57:08
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient } from '@components'
import { BlurViewBottomTab, BlurViewRoot } from '@_'
import { StatusBarPlaceholder } from '@_/base/status-bar-placeholder'
import { useStore } from '@stores'
import { IOS } from '@constants'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import Assets from '../assets'
import Auth from '../auth'
import { heroGradient, memoStyles } from './styles'

import type { PropsWithChildren } from 'react'
import type { Ctx } from '../../types'

function Scroll({ children }: PropsWithChildren) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const gradient = heroGradient()

  const elScroll = (
    <View style={styles.container}>
      {IOS && (
        <LinearGradient
          {...gradient}
          style={styles.backdrop}
          pointerEvents='none'
          accessible={false}
        />
      )}
      <TinygrailScrollView style={styles.transparent} onRefresh={$.refresh}>
        <View style={styles.cover}>
          {!IOS && <LinearGradient {...gradient} style={styles.backdrop} pointerEvents='none' />}
          <StatusBarPlaceholder />
          <View style={styles.content}>
            <Auth />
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
