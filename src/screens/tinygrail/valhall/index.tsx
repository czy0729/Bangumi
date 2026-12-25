/*
 * @Author: czy0729
 * @Date: 2019-11-29 21:55:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailHeader from '@tinygrail/_/header'
import TinygrailPage from '@tinygrail/_/page'
import Tabs from './tabs'
import { useTinygrailValhallPage } from './hooks'
import { HM } from './ds'

import type { NavigationProps } from '@types'

/** 英灵殿 */
function TinygrailValhall(props: NavigationProps) {
  const { id } = useTinygrailValhallPage(props)

  return (
    <Component id='screen-tinygrail-valhall'>
      <StoreContext.Provider value={id}>
        <TinygrailPage header={false}>
          <Tabs />
        </TinygrailPage>
        <TinygrailHeader title='英灵殿' hm={HM} go />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailValhall)
