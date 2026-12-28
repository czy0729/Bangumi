/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 头图、用户信息和吸顶分类栏
 */
import { useContext } from 'react'
import { View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import BackgroundImage from '../../component/background-image'
import HeaderComponent from '../../component/header-component'
import Sensor from '../../component/sensor'
import TabBarLeft from '../../component/tab-bar-left'
import TopNavbar from '../../component/top-navbar'
import TabBar from '../tab/tab-bar'
import { ScrollContext } from '../hooks'
import { useHeaderMotion } from './hooks'
import { memoStyles } from './styles'

import type { RenderTabBarProps } from '../tab/types'

function Header(props: RenderTabBarProps) {
  const layout = useContext(ScrollContext)
  const styles = memoStyles()
  const { fixed, container, image, mask, profile, title, gesture } = useHeaderMotion(layout)

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={stl(styles.container, container)} pointerEvents='box-none'>
        <View style={{ height: layout.expanded }} pointerEvents='box-none'>
          <Animated.View style={stl(styles.image, image)} pointerEvents='none'>
            <View style={styles.clip} collapsable={false}>
              <BackgroundImage fixed={fixed} style={styles.sensorImage} />
            </View>
            <Animated.View style={stl(styles.mask, mask)} />
          </Animated.View>
          <Animated.View style={stl(styles.title, title)} pointerEvents='none'>
            <TopNavbar />
          </Animated.View>
          <Animated.View
            style={stl(styles.profile, profile)}
            pointerEvents={fixed ? 'none' : 'box-none'}
          >
            <HeaderComponent fixed={fixed} />
            <Sensor style={styles.sensor} />
          </Animated.View>
        </View>
        <View style={styles.tabs}>
          <TabBar {...props} />
          <View style={styles.left}>
            <TabBarLeft />
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  )
}

export default observer(Header)
