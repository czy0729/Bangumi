/*
 * @Author: czy0729
 * @Date: 2023-03-26 03:40:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 04:21:12
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { TabBar as TabViewTabBar } from '@components'
import { _ } from '@stores'
import { useInsets } from '@utils/hooks'
import { stl } from '@utils/utils'
import { renderLabel } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

/** Tab 栏 */
function TabBar(props: Props) {
  const { headerHeight } = useInsets()

  const styles = memoStyles()

  const W_TAB = _.window.width / props.navigationState.routes.length
  const tabBarStyle = useMemo(
    () => stl(styles.tabBar, { top: headerHeight }),
    [styles, headerHeight]
  )
  const tabStyle = useMemo(() => stl(styles.tab, { width: W_TAB }), [styles, W_TAB])
  const indicatorStyle = useMemo(
    () => stl(styles.indicator, { marginLeft: (W_TAB - styles.indicator.width) / 2 }),
    [styles, W_TAB]
  )

  return (
    <TabViewTabBar
      {...props}
      style={tabBarStyle}
      tabStyle={tabStyle}
      labelStyle={styles.label}
      indicatorStyle={indicatorStyle}
      pressOpacity={1}
      pressColor='transparent'
      scrollEnabled
      renderLabel={renderLabel}
    />
  )
}

export default observer(TabBar)
