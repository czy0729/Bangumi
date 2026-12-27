/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 16:00:00
 *
 * 单日放送星期栏
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { Flex, TabBar, TabView, Text } from '@components'
import { _, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { KEEP_DISTANCE } from '../../ds'
import { getBroadcastPage, getDateRoutes, getWeekStart } from '../../utils'
import ToolBar from '../tool-bar'
import List from './index'
import { memoStyles } from './styles'

import type { Label, TabBarSceneProps } from '@components/tabs-v2/types'
import type { Ctx, DateRoute, DateTabPress, TabsProps } from '../../types'

function Tabs({ forwardRef, onContentSizeChange }: TabsProps) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const weekStart = getWeekStart()
  const today = getBroadcastPage($.state.lateNight)
  const routes = useMemo(() => getDateRoutes(weekStart), [weekStart])
  const page = $.page
  const navigationState = useMemo(() => ({ index: page, routes }), [page, routes])
  const elToolBar = useMemo(() => <ToolBar />, [])
  const renderScene = useCallback(
    ({ route }: { route: DateRoute }) => (
      <List page={route.page} forwardRef={forwardRef} onContentSizeChange={onContentSizeChange} />
    ),
    [forwardRef, onContentSizeChange]
  )
  const renderLabel = useCallback(
    ({ route, focused }: Label<DateRoute>) => (
      <Flex direction='column'>
        <Text
          type={route.page === today ? 'main' : focused ? 'title' : 'sub'}
          size={13}
          bold={focused}
        >
          {route.title}
        </Text>
        <Text type={focused ? 'title' : 'sub'} size={10} numberOfLines={1} adjustsFontSizeToFit>
          {route.monthDay}
        </Text>
      </Flex>
    ),
    [today]
  )

  // 默认 jumpTo 会在跨页跳转期间保活沿途场景。
  const handleTabPress = useStableFn((event: DateTabPress) => {
    event.preventDefault()
    $.onTabChange(event.route.page)
  })
  const renderTabBar = useCallback(
    (props: TabBarSceneProps<DateRoute>) => (
      <TabBar
        {...props}
        navigationState={navigationState}
        style={styles.tabBar}
        tabStyle={styles.tab}
        indicatorStyle={styles.indicator}
        scrollEnabled
        renderLabel={renderLabel}
        onTabPress={handleTabPress}
      />
    ),
    [navigationState, styles, renderLabel, handleTabPress]
  )

  return (
    <TabView
      key={_.orientation}
      style={styles.pager}
      initialLayout={{ width: _.window.width }}
      lazy
      lazyPreloadDistance={KEEP_DISTANCE}
      keepDistance={KEEP_DISTANCE}
      animationEnabled={false}
      navigationState={navigationState}
      renderTabBar={renderTabBar}
      renderContentHeaderComponent={elToolBar}
      renderScene={renderScene}
      onIndexChange={$.onTabChange}
    />
  )
}

export default observer(Tabs)
