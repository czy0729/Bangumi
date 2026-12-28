/*
 * @Author: czy0729
 * @Date: 2022-03-16 16:30:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * iOS 时光机滚动容器
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { TabView } from '@components'
import { _, systemStore } from '@stores'
import CollectionList from '../component/collection-list'
import Menu from '../component/menu'
import { TABS } from '../ds'
import Header from './header'
import Scene from './scene'
import SceneLoading from './scene/loading'
import { ScrollContext, useScrollLayout } from './hooks'

import type { RenderTabBarProps, TabBarRoute } from './tab/types'

const loading = <SceneLoading />

function renderLoading() {
  return loading
}

function renderScene({ route }: { route: TabBarRoute }) {
  const page = TABS.findIndex(tab => tab.key === route.key)
  return <CollectionList page={page} adapter={Scene} loading={renderLoading()} />
}

function Scroll() {
  const { layout, navigationState, onLayout, onSwipeStart, onIndexChange, prepareTab } =
    useScrollLayout()
  const renderTabBar = useCallback(
    (props: RenderTabBarProps) => (
      <Header
        {...props}
        jumpTo={key => {
          prepareTab(key)
          props.jumpTo(key)
        }}
      />
    ),
    [prepareTab]
  )

  return (
    <ScrollContext.Provider value={layout}>
      <View style={_.container.flex} onLayout={onLayout}>
        <TabView
          lazy
          initialLayout={{ width: _.window.width }}
          keepDistance={systemStore.keepDistance}
          navigationState={navigationState}
          renderTabBar={renderTabBar}
          renderLazyPlaceholder={renderLoading}
          renderScene={renderScene}
          onSwipeStart={onSwipeStart}
          onIndexChange={onIndexChange}
        />
        <Menu />
      </View>
    </ScrollContext.Provider>
  )
}

export default observer(Scroll)
