/*
 * @Author: czy0729
 * @Date: 2019-09-19 00:35:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import Tabs from './component/tabs'
import Header from './header'
import { useTinygrailLogsPage } from './hooks'

import type { NavigationProps } from '@types'

function TinygrailLogs(props: NavigationProps) {
  const { id } = useTinygrailLogsPage(props)

  return (
    <Component id='screen-tinygrail-logs'>
      <StoreContext.Provider value={id}>
        <TinygrailPage header={false}>
          <Tabs />
        </TinygrailPage>
        <Header />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailLogs)
