/*
 * @Author: czy0729
 * @Date: 2019-09-10 20:46:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 16:40:00
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import Scroll from './component/scroll'
import Header from './header'
import { useTinygrailDealPage } from './hooks'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 交易 */
function TinygrailDeal(props: NavigationProps) {
  const { id } = useTinygrailDealPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-deal'>
      <StoreContext.Provider value={id}>
        <TinygrailPage header={false} style={styles.page}>
          <Header />
          <Scroll />
        </TinygrailPage>
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailDeal)
