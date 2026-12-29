/*
 * @Author: czy0729
 * @Date: 2023-07-28 15:24:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 12:00:00
 */
import { observer } from 'mobx-react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { MainNavigation } from '@components/main-navigation'
import { systemStore } from '@stores'
import { getInitialRouteName, getTabConfig, renderTabBar } from './utils'
import { DEFAULT_SCREEN_OPTIONS } from './ds'
import { memoStyles } from './styles'

const Tab = createBottomTabNavigator()

function BottomTabNavigator() {
  const styles = memoStyles()

  const { homeRenderTabs, tinygrail: isTinygrailEnabled, bottomTabLazy } = systemStore.setting

  const tabConfigs = getTabConfig(!!isTinygrailEnabled)

  return (
    <MainNavigation enabled={systemStore.navigationRedesign}>
      <Tab.Navigator
        initialRouteName={getInitialRouteName()}
        screenOptions={
          bottomTabLazy
            ? DEFAULT_SCREEN_OPTIONS
            : {
                ...DEFAULT_SCREEN_OPTIONS,
                lazy: false
              }
        }
        sceneContainerStyle={styles.sceneContainerStyle}
        tabBar={renderTabBar}
      >
        {tabConfigs.map(config => {
          if (!config.showCondition(homeRenderTabs)) return null

          return (
            <Tab.Screen
              key={config.name}
              name={config.name}
              component={config.component}
              initialParams={config.initialParams}
            />
          )
        })}
      </Tab.Navigator>
    </MainNavigation>
  )
}

export default observer(BottomTabNavigator)
