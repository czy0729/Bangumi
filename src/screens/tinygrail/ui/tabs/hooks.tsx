/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯选项卡 hooks
 */
import { useCallback, useMemo } from 'react'
import { _ } from '@stores'
import { stl } from '@utils'
import { SceneMap, TabBar } from '@components/tab-view'
import TabsLabel from './label'
import { createScenes, getTabWidth } from './utils'
import { ANDROID_RIPPLE, W_INDICATOR } from './ds'
import { memoStyles } from './styles'

import type { JSX } from 'react'
import type { Label, Route, TabBarSceneProps, UseRenderTabBarOptions } from './types'

/** 渲染场景映射 */
export function useRenderScene<T extends Route>(
  routes: readonly T[],
  renderItem: (item: T, index?: number) => JSX.Element
) {
  return useMemo(() => SceneMap(createScenes(routes, renderItem)), [renderItem, routes])
}

/** Tab 宽度 */
export function useTabWidth(routes: readonly Route[], tabBarLength?: number) {
  return useMemo(
    () => getTabWidth(tabBarLength ?? routes.length, _.window.width),
    [routes.length, tabBarLength]
  )
}

/** TabBar 渲染 */
export function useRenderTabBar<T extends Route>({
  tabWidth,
  backgroundColor,
  borderBottomColor,
  underlineColor,
  renderLabel,
  textColor
}: UseRenderTabBarOptions<T>) {
  const styles = memoStyles()

  const defaultRenderLabel = useCallback(
    (item: Label<T>) => <TabsLabel {...item} textColor={textColor} />,
    [textColor]
  )

  return useCallback(
    ({ layout, position, jumpTo, navigationState }: TabBarSceneProps<T>) => (
      <TabBar
        layout={layout}
        position={position}
        jumpTo={jumpTo}
        navigationState={{ ...navigationState, routes: [...navigationState.routes] as T[] }}
        style={stl(
          styles.tabBar,
          backgroundColor && { backgroundColor },
          borderBottomColor && { borderBottomColor }
        )}
        tabStyle={stl(styles.tab, { width: tabWidth })}
        labelStyle={styles.label}
        indicatorStyle={stl(
          styles.indicator,
          { marginLeft: (tabWidth - W_INDICATOR) / 2 },
          underlineColor && { backgroundColor: underlineColor }
        )}
        pressOpacity={1}
        pressColor='transparent'
        scrollEnabled
        android_ripple={ANDROID_RIPPLE}
        renderLabel={renderLabel ?? defaultRenderLabel}
      />
    ),
    [
      styles,
      tabWidth,
      backgroundColor,
      borderBottomColor,
      underlineColor,
      renderLabel,
      defaultRenderLabel
    ]
  )
}
