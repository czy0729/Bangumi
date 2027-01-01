/*
 * @Author: czy0729
 * @Date: 2019-12-30 18:01:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-10 10:20:00
 *
 * 索引
 */
import { observer } from 'mobx-react'
import { Component, HeaderPlaceholder, Page } from '@components'
import { StoreContext } from '@stores'
import List from './component/list'
import Options from './component/options'
import Header from './header'
import { useBrowserPage } from './hooks'

import type { NavigationProps } from '@types'

/** 索引 */
function Browser(props: NavigationProps) {
  const { id, $ } = useBrowserPage(props)

  return (
    <Component id='screen-browser'>
      <StoreContext.Provider value={id}>
        <Page loaded={$.state._loaded} loading={!$.list._loaded}>
          <HeaderPlaceholder />
          <List />
        </Page>
        <Header />
        <Options />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Browser)
