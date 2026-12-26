/*
 * @Author: czy0729
 * @Date: 2020-03-05 17:59:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 07:46:51
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import List from './component/list'
import Modal from './component/modal'
import Header from './header'
import { useTinygrailItemsPage } from './hooks'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 我的道具 */
function TinygrailItems(props: NavigationProps) {
  const { id } = useTinygrailItemsPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-items'>
      <StoreContext.Provider value={id}>
        <TinygrailPage style={styles.page}>
          <List />
          <Modal />
        </TinygrailPage>
        <Header />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailItems)
