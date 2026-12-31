/*
 * @Author: czy0729
 * @Date: 2023-08-01 19:19:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-20 00:00:00
 *
 * iOS 面板底色由自身提供, 毛玻璃只负责模糊, 不依赖背后画面的明暗
 */
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { BlurView } from '../../blur-layer/surface'
import { BLURVIEW_TINT_DARK, BLURVIEW_TINT_LIGHT } from '../../blur-view'
import { memoStyles } from './styles'

import type { Props } from './types'

function Container({ children }: Props) {
  const styles = memoStyles()

  const { bottom } = useSafeAreaInsets()
  const paddingBottom = _.ios(20, bottom)
  if (!systemStore.blurInput) {
    return (
      <View style={[styles.container, styles.plain, { paddingBottom }]}>{children}</View>
    )
  }

  return (
    <BlurView
      style={[styles.container, styles.base, { paddingBottom }]}
      fallbackStyle={styles.plain}
      tint={_.select(BLURVIEW_TINT_LIGHT, BLURVIEW_TINT_DARK)}
      intensity={100}
    >
      {children}
    </BlurView>
  )
}

export default observer(Container)
