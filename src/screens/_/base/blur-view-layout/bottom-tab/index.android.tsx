/*
 * @Author: czy0729
 * @Date: 2023-08-10 03:36:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 01:07:27
 */
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { useRoute } from '@react-navigation/native'
import { HardwareTextureBlurView, SafeAreaBottom } from '@components'
import { useMainNavigation } from '@components/main-navigation/context'
import { _, systemStore } from '@stores'
import { memoStyles } from './styles'

/** 底部 Tab 毛玻璃背景 */
export const BlurViewBottomTab = observer(() => {
  const { bottom } = useSafeAreaInsets()
  const route = useRoute()
  if (useMainNavigation()) {
    if (route.name !== 'Tinygrail') return null
    return <View pointerEvents='none' style={{ height: Math.max(0, _.bottom - bottom - _.md) }} />
  }

  const styles = memoStyles()

  if (!systemStore.blurBottomTabs) {
    return <SafeAreaBottom style={styles.bottomTabFill} type='height' />
  }

  return (
    <View>
      <HardwareTextureBlurView style={[styles.bottomTabBlur, { height: bottom + _.tabBarHeight }]} />
    </View>
  )
})

export default BlurViewBottomTab
