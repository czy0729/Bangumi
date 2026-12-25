/*
 * @Author: czy0729
 * @Date: 2021-02-28 14:13:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:30:00
 *
 * 通天塔
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import TinygrailStarsLogs from '@tinygrail/_/stars-logs'
import BandNav from './component/band-nav'
import List from './component/list'
import ToolBar from './component/tool-bar'
import Header from './header'
import { useTinygrailStarPage } from './hooks'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 通天塔 */
function TinygrailStar(props: NavigationProps) {
  const { id, $, navigation } = useTinygrailStarPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-star'>
      <StoreContext.Provider value={id}>
        <TinygrailPage header={false} style={styles.page}>
          <BandNav />
          <ToolBar />
          <List />
          <TinygrailStarsLogs
            navigation={navigation}
            show={$.state.showLogs}
            onToggle={$.onToggleLogs}
          />
        </TinygrailPage>
        <Header />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailStar)
