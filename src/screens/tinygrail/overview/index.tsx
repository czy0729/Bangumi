/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:12:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailHeader from '@tinygrail/_/header'
import TinygrailPage from '@tinygrail/_/page'
import Tabs from './component/tabs'
import { useTinygrailOverviewPage } from './hooks'
import { HM } from './ds'

import type { NavigationProps } from '@types'

/** 热门榜单 */
function TinygrailOverview(props: NavigationProps) {
  const { id } = useTinygrailOverviewPage(props)

  return (
    <Component id='screen-tinygrail-overview'>
      <StoreContext.Provider value={id}>
        <TinygrailPage header={false}>
          <Tabs />
        </TinygrailPage>
        <TinygrailHeader title='热门榜单' hm={HM} go />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailOverview)
