/*
 * @Author: czy0729
 * @Date: 2019-04-12 13:56:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-31 00:00:00
 *
 * 时间胶囊页面入口与布局
 */
import { observer } from 'mobx-react'
import { Component } from '@components/component'
import { Page } from '@components/page'
import { StoreContext } from '@stores'
import Extra from './component/extra'
import Tab from './component/tab'
import Header from './header'
import { useTimelinePage } from './hooks'

import type { NavigationProps } from '@types'

/** 时间胶囊 */
function Timeline(props: NavigationProps) {
  const { id, $ } = useTimelinePage(props)

  return (
    <Component id='screen-timeline'>
      <StoreContext.Provider value={id}>
        <Page>
          {$.state._loaded && <Tab />}
          <Header />
        </Page>
        <Extra />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Timeline)
