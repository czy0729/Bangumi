/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:12:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 15:30:00
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import Tabs from './component/tabs'
import { CardContext } from './context'
import Header from './header'
import { useTinygrailICOPage } from './hooks'

import type { NavigationProps } from '@types'

/** ICO 榜单 */
function TinygrailICO(props: NavigationProps) {
  const { id, $ } = useTinygrailICOPage(props)
  const card = $.state.card

  return (
    <Component id='screen-tinygrail-ico'>
      <StoreContext.Provider value={id}>
        <CardContext.Provider value={card}>
          <TinygrailPage header={false}>
            <Tabs />
          </TinygrailPage>
          <Header card={card} onPress={$.switchLayout} />
        </CardContext.Provider>
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailICO)
