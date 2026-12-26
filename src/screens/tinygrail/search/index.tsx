/*
 * @Author: czy0729
 * @Date: 2019-09-03 21:52:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-09 13:49:38
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { StoreContext } from '@stores'
import TinygrailHeader from '@tinygrail/_/header'
import TinygrailPage from '@tinygrail/_/page'
import History from './component/history'
import Result from './component/result'
import SearchBar from './component/search-bar'
import { useTinygrailSearchPage } from './hooks'
import { HM } from './ds'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 人物直达 */
function TinygrailSearch(props: NavigationProps) {
  const { id, $ } = useTinygrailSearchPage(props)

  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-search'>
      <StoreContext.Provider value={id}>
        <TinygrailPage>
          <View style={styles.column}>
            <SearchBar />
            {$.state.status === 'idle' ? <History /> : <Result />}
          </View>
        </TinygrailPage>
        <TinygrailHeader title='人物直达' hm={HM} go />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailSearch)
