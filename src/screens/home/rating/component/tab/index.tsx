/*
 * @Author: czy0729
 * @Date: 2022-03-15 17:19:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 09:00:00
 *
 * 收藏状态 TabView: 标签带数量占位, 按条目类型替换动词
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { TabBar, TabView } from '@components'
import { _, useStore } from '@stores'
import { useInsets } from '@utils/hooks'
import { TABS } from '../../ds'
import Label from './label'
import renderScene from './renderScene'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props as LabelProps } from './label/types'

function Tab() {
  const { $ } = useStore<Ctx>()

  const { headerStyle } = useInsets()

  const { page } = $.state
  const navigationState = useMemo(
    () => ({
      index: page,
      routes: TABS
    }),
    [page]
  )

  const handleRenderLabel = useCallback(
    ({ route, focused }: LabelProps) => <Label route={route} focused={focused} />,
    []
  )

  const styles = memoStyles()

  const handleRenderTabBar = useCallback(
    props => (
      <TabBar
        {...props}
        style={styles.tabBar}
        tabStyle={styles.tab}
        labelStyle={styles.label}
        indicatorStyle={styles.indicator}
        pressOpacity={1}
        pressColor='transparent'
        renderLabel={handleRenderLabel}
      />
    ),
    [styles, handleRenderLabel]
  )

  return (
    <TabView
      key={_.orientation}
      style={headerStyle}
      lazyPreloadDistance={0}
      navigationState={navigationState}
      renderTabBar={handleRenderTabBar}
      renderScene={renderScene}
      onIndexChange={$.onChange}
    />
  )
}

export default observer(Tab)
