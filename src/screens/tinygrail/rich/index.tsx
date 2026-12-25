/*
 * @Author: czy0729
 * @Date: 2019-09-16 19:29:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 15:00:00
 *
 * 番市首富
 */
import { observer } from 'mobx-react'
import { Component, Page } from '@components'
import { _, StoreContext } from '@stores'
import { stl } from '@utils'
import Detail from './component/detail'
import Tabs from './component/tabs'
import Header from './header'
import { useTinygrailRichPage } from './hooks'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

function TinygrailRich(props: NavigationProps) {
  const { id } = useTinygrailRichPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-rich'>
      <StoreContext.Provider value={id}>
        <Page style={stl(_.container.tinygrail, styles.page)}>
          <Tabs />
        </Page>
        <Detail />
        <Header />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailRich)
