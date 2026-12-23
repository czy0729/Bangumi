/*
 * @Author: czy0729
 * @Date: 2019-12-23 13:55:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { observer } from 'mobx-react'
import { Component, HeaderV2, Page } from '@components'
import { StoreContext } from '@stores'
import { useTinygrailTemplesPage } from './hooks'
import { HM } from './ds'
import Tabs from './tabs'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 精炼天梯 */
function TinygrailTemples(props: NavigationProps) {
  const { id } = useTinygrailTemplesPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-temples'>
      <StoreContext.Provider value={id}>
        <Page style={styles.page}>
          <Tabs />
        </Page>
        <HeaderV2 backgroundStyle={styles.headerBg} title='精炼天梯' hm={HM} />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailTemples)
