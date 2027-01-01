/*
 * @Author: czy0729
 * @Date: 2019-03-22 08:46:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:35:06
 */
import { observer } from 'mobx-react'
import { Component } from '@components/component'
import { Page } from '@components/page'
import Mesume from '@_/wrapped/live-2d/component/mesume'
import { StoreContext } from '@stores'
import Extra from './component/extra'
import List from './component/list'
import { useDiscoveryPage } from './hooks'

import type { NavigationProps } from '@types'

/** 发现 */
function Discovery(props: NavigationProps) {
  const { $, id } = useDiscoveryPage(props)

  return (
    <Component id='screen-discovery'>
      <StoreContext.Provider value={id}>
        <Page>
          <List />
          <Mesume dragging={$.state.dragging} />
        </Page>
        <Extra />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Discovery)
