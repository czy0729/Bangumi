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

/**
 * 底部 Tab 毛玻璃背景
 *
 * iOS 使用正常 expo-blur 作为背景即可
 *
 * 安卓底部 Tab 毛玻璃背景, 为什么会这么写, 因为要满足几个不会触发问题的条件:
 * - 不使用 expo-blur, 因为同一页面多个 expo-blur 会触发 native-stack 过渡动画闪屏;
 * - 这个 react-native-realtimeblurview 库有一个小问题, 就是底部 Tab 高度不够, 会导致他不够模糊,
 *   而距离底部 1pt, 这个问题又好了, 所以给底部增加 1pt 防止这个问题;
 */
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
      <HardwareTextureBlurView
        style={[
          styles.bottomTabBlur,
          {
            height: bottom + _.tabBarHeight
          }
        ]}
        containerStyle={styles.container}
        edgeBottom
        edgeColor={_.select(_.colorPlain, _.deep(_._colorPlain, _._colorDarkModeLevel1))}
      />
      <View style={styles.placeholder} />
    </View>
  )
})

export default BlurViewBottomTab
