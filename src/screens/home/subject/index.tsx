/*
 * @Author: czy0729
 * @Date: 2019-03-23 04:16:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 10:00:00
 *
 * 条目页面 (滚动区块容器 + 头部 + 悬浮层)
 */
import { observer } from 'mobx-react'
import { Component, Page } from '@components'
import { useHeaderScroll } from '@components/header-v2/hooks'
import { StoreContext } from '@stores'
import { IOS, WEB } from '@constants'
import Bg from './component/bg'
import Extra from './component/extra'
import List from './component/list'
import Header from './header'
import { useSubjectPage } from './hooks'

import type { NavigationProps } from '@types'

/** 条目 */
function Subject(props: NavigationProps) {
  const {
    id,
    $,
    handleForwardRef,
    cancelScroll,
    handleBlockRef,
    handleScrollIntoViewIfNeeded,
    handleScrollTo,
    handleScrollToTop
  } = useSubjectPage(props)
  const { scrollOffset, transitionProgress } = useHeaderScroll($)

  return (
    <Component id='screen-subject'>
      <StoreContext.Provider value={id}>
        <Page statusBar={$.state.fixed ? 'auto' : 'light'}>
          {IOS && <Bg />}
          <List
            forwardRef={handleForwardRef}
            scrollOffset={WEB ? undefined : scrollOffset}
            onScrollBeginDrag={cancelScroll}
            onScrollIntoViewIfNeeded={handleScrollIntoViewIfNeeded}
            onBlockRef={handleBlockRef}
          />
        </Page>
        <Header
          transitionProgress={WEB ? undefined : transitionProgress}
          onScrollTo={handleScrollTo}
          onScrollToTop={handleScrollToTop}
        />
        <Extra />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Subject)
