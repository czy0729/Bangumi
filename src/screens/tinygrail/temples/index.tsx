/*
 * @Author: czy0729
 * @Date: 2019-12-23 13:55:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:59:00
 */
import { observer } from 'mobx-react'
import { Component, HeaderPlaceholder, HeaderV2, Page } from '@components'
import { _, StoreContext } from '@stores'
import { useTinygrailTemplesPage } from './hooks'
import { HM } from './ds'
import List from './list'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

/** 最新圣殿 */
function TinygrailTemples(props: NavigationProps) {
  const { id, $ } = useTinygrailTemplesPage(props)
  const styles = memoStyles()

  return (
    <Component id='screen-tinygrail-temples'>
      <StoreContext.Provider value={id}>
        <Page style={styles.page} loaded={$.templeLast._loaded} loadingColor={_.colorTinygrailText}>
          <HeaderPlaceholder />
          <List />
        </Page>
        <HeaderV2 backgroundStyle={styles.headerBg} title='最新圣殿' hm={HM} />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailTemples)
