/*
 * @Author: czy0729
 * @Date: 2026-12-28 11:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 11:00:00
 *
 * 分类栏下方的加载占位
 */
import { useContext } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { ScrollContext } from '../hooks'
import { memoStyles } from './styles'

function SceneLoading() {
  const { headerY, spacer } = useContext(ScrollContext)
  const styles = memoStyles()
  const indicator = useAnimatedStyle(() => ({
    transform: [{ translateY: (spacer - headerY.value) / 2 }]
  }))

  return (
    <View style={styles.loading}>
      <Animated.View style={indicator}>
        <Loading.Raw />
      </Animated.View>
    </View>
  )
}

export default observer(SceneLoading)
