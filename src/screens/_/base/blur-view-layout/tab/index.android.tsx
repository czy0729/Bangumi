/*
 * @Author: czy0729
 * @Date: 2023-08-10 04:26:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 01:07:36
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { HardwareTextureBlurView } from '@components'
import { useMainNavigation } from '@components/main-navigation/context'
import { HeaderBackground } from '@components/main-navigation/header'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { H_TABBAR } from './ds'
import { memoStyles } from './styles'

/**
 * TabView 顶部的毛玻璃背景 (Android)
 */
export const BlurViewTab = observer(({ length = 0 }) => {
  const { headerHeight } = useInsets()

  if (useMainNavigation()) {
    return <HeaderBackground height={headerHeight + (length <= 1 ? _.sm : H_TABBAR)} />
  }
  const styles = memoStyles()

  // 未开启毛玻璃时渲染纯色背景
  if (!systemStore.blurTopTabs) {
    return (
      <View
        style={stl(
          styles.android,
          {
            height: headerHeight + H_TABBAR
          },
          styles.view,
          length <= 1 && {
            height: headerHeight + _.sm
          }
        )}
        removeClippedSubviews
        pointerEvents='none'
      />
    )
  }

  return (
    <HardwareTextureBlurView
      style={stl(
        styles.android,
        {
          height: headerHeight + H_TABBAR
        },
        length <= 1 && {
          height: headerHeight + _.sm
        }
      )}
      edgeTop
      edgeColor={_.select(_.colorPlain, _.deepDark ? _._colorPlain : _._colorDarkModeLevel1)}
    />
  )
})

export default BlurViewTab
