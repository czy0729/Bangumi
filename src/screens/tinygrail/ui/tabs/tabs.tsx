/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯选项卡视图
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { TabView } from '@components/tab-view'
import { FROZEN_FN } from '@constants'
import { useStableFn } from '@utils/hooks'
import GrailSectionNav from '../section-nav'
import { useRenderScene, useRenderTabBar, useTabWidth } from './hooks'

import type { Props, Route, TabBarSceneProps } from './types'

function TabsView<T extends Route>({
  routes = [],
  tabBarLength,
  page = 0,
  lazy = true,
  lazyPreloadDistance = 0,
  swipeEnabled = true,
  variant = 'underline',
  sectionMode,
  counts,
  sectionTabStyle,
  sectionLabelSize,
  textColor,
  backgroundColor,
  borderBottomColor,
  underlineColor,
  renderItem,
  renderLabel,
  onChange = FROZEN_FN,
  ...other
}: Props<T>) {
  const renderScene = useRenderScene(routes, renderItem)
  const tabWidth = useTabWidth(routes, tabBarLength)
  const navigationState = useMemo(() => ({ index: page, routes }), [page, routes])
  const underlineTabBar = useRenderTabBar({
    tabWidth,
    backgroundColor,
    borderBottomColor,
    underlineColor,
    renderLabel,
    textColor
  })
  const sectionTabBar = useStableFn(
    ({ jumpTo, navigationState: state, position }: TabBarSceneProps<T>) => (
      <GrailSectionNav
        mode={sectionMode}
        sections={routes.map(route => route.key)}
        current={routes[state.index]?.key ?? ''}
        labels={routes.reduce<Record<string, string>>((map, route) => {
          map[route.key] = route.title ?? route.key
          return map
        }, {})}
        counts={counts}
        tabStyle={sectionTabStyle}
        labelSize={sectionLabelSize}
        backgroundColor={backgroundColor}
        indicatorPosition={position}
        onSelect={jumpTo}
      />
    )
  )

  return (
    <Component id='tinygrail-tabs'>
      <TabView
        lazy={lazy}
        lazyPreloadDistance={lazyPreloadDistance}
        swipeEnabled={swipeEnabled}
        navigationState={navigationState}
        renderScene={renderScene}
        onIndexChange={onChange}
        renderTabBar={variant === 'section' ? sectionTabBar : underlineTabBar}
        {...other}
      />
    </Component>
  )
}

export default observer(TabsView) as typeof TabsView
