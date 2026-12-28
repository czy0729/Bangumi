/*
 * @Author: czy0729
 * @Date: 2020-01-02 16:52:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 目录
 */
import { observer } from 'mobx-react'
import { Component, Empty, HeaderPlaceholder, Page } from '@components'
import { StoreContext } from '@stores'
import List from './component/list'
import Options from './component/options'
import Header from './header'
import { useCatalogPage } from './hooks'

import type { NavigationProps } from '@types'

/** 目录 */
function Catalog(props: NavigationProps) {
  const { id, $ } = useCatalogPage(props)

  return (
    <Component id='screen-catalog'>
      <StoreContext.Provider value={id}>
        <Page loaded={$.state._loaded} loading={!$.catalog._loaded}>
          <HeaderPlaceholder />
          {$.isLimit ? <Empty text='此功能仅对正常注册用户开放' /> : <List />}
        </Page>
        <Header />
        <Options />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Catalog)
