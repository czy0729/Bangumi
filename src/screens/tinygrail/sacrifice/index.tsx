/*
 * @Author: czy0729
 * @Date: 2019-11-17 04:20:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 资产重组页面与顶部功能导航
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { _, StoreContext } from '@stores'
import TinygrailPage from '@tinygrail/_/page'
import Feature from './component/feature'
import RefineModal from './component/refine-modal'
import Header from './header'
import { useTinygrailSacrificePage } from './hooks'

import type { NavigationProps } from '@types'

function TinygrailSacrifice(props: NavigationProps) {
  const { id } = useTinygrailSacrificePage(props)
  return (
    <Component id='screen-tinygrail-sacrifice'>
      <StoreContext.Provider value={id}>
        <TinygrailPage>
          <View style={_.container.flex}>
            <Feature />
          </View>
        </TinygrailPage>
        <Header />
        <RefineModal />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailSacrifice)
