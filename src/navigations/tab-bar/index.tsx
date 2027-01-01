/*
 * @Author: czy0729
 * @Date: 2022-03-09 23:42:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-16 22:31:19
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components/flex'
import { FloatingBar } from '@components/main-navigation/bar'
import { useMainNavigation, useTabAnchor } from '@components/main-navigation/context'
import { SafeAreaBottom } from '@components/safe-area-bottom'
import { BlurView } from '@_/base/blur-view'
import { _ } from '@stores'
import { stl } from '@utils'
import { IOS } from '@constants'
import { TAB_CONFIG_BY_NAME } from './config'
import TabBarItem, { EVENT_APP_TAB_PRESS } from './item'
import { styles } from './styles'

export { EVENT_APP_TAB_PRESS }

import type { Props } from './types'

function TabBar({ state, descriptors, navigation }: Props) {
  const enabled = useMainNavigation()
  const anchor = useTabAnchor()
  const focusedOptions = descriptors[state.routes[state.index].key].options
  if (focusedOptions.tabBarVisible === false) return null
  if (enabled) {
    return <FloatingBar state={state} navigation={navigation} config={TAB_CONFIG_BY_NAME} />
  }

  return (
    <SafeAreaBottom style={stl(IOS && styles.tabBar)} type={_.ios('height', 'bottom')}>
      <Flex style={styles.tabBar} align={_.ios('start', 'center')}>
        <View {...anchor} style={_.absoluteFill} collapsable={false} pointerEvents='none' />
        {IOS && <BlurView style={_.absoluteFill} />}
        {state.routes.map((route, index: number) => (
          <TabBarItem
            key={route.name}
            navigation={navigation}
            route={route}
            config={TAB_CONFIG_BY_NAME[route.name]}
            isFocused={state.index === index}
          />
        ))}
      </Flex>
    </SafeAreaBottom>
  )
}

export default observer(TabBar)
