/*
 * @Author: czy0729
 * @Date: 2023-12-27 21:49:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { NestedScrollParallaxHeader } from '@components'
import { _, systemStore, uiStore, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import BackgroundImage from '../component/background-image'
import HeaderComponent from '../component/header-component'
import Menu from '../component/menu'
import Sensor from '../component/sensor'
import TabBarLeft from '../component/tab-bar-left'
import TopNavbarComponent from '../component/top-navbar'
import { TABS } from '../ds'
import NestedList from './list'
import { OffsetsContext } from './list/hooks'
import { renderLabel } from './utils'
import { styles } from './styles'

import type { Ctx } from '../types'

/** 安卓用 */
function NestedScroll() {
  const { $ } = useStore<Ctx>()
  const { page, subjectType } = $.state
  const { list } = $
  const { userGridNum } = systemStore.setting
  const { orientation } = _
  const offsets = useMemo(
    () => new Map<number, number>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [subjectType, list, userGridNum, orientation]
  )
  const elHeader = useMemo(
    () => (
      <>
        <HeaderComponent />
        <Sensor style={styles.sensor} />
      </>
    ),
    []
  )
  const elTopNavbar = useMemo(() => <TopNavbarComponent />, [])
  const elTabBarLeft = useMemo(() => <TabBarLeft />, [])
  const handleBackground = useStableFn((fixed: boolean) => <BackgroundImage fixed={fixed} />)
  const handleIndexChange = useStableFn((index: number) => {
    $.onChange(index)
    uiStore.closeAll()
  })

  return (
    <OffsetsContext.Provider value={offsets}>
      <NestedScrollParallaxHeader
        pages={TABS}
        initialPage={page}
        lazyDistance={1}
        tabBarLocalKey='UserV2|NestedScroll'
        headerRef={$.forwardHeaderRef}
        HeaderComponent={elHeader}
        TopNavbarComponent={elTopNavbar}
        BackgroundComponent={handleBackground}
        TabBarLeft={elTabBarLeft}
        renderLabel={renderLabel}
        onIndexChange={handleIndexChange}
      >
        {TABS.map(({ key }, index) => (
          <NestedList key={key} page={index} />
        ))}
      </NestedScrollParallaxHeader>
      <Menu />
    </OffsetsContext.Provider>
  )
}

export default observer(NestedScroll)
