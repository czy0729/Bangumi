/*
 * @Author: czy0729
 * @Date: 2019-04-29 19:28:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-30 00:00:00
 */
import { useState } from 'react'
import { observer } from 'mobx-react'
import './styles'
import { Component, Page } from '@components'
import { useHeaderScroll } from '@components/header-v2/hooks'
import { StoreContext } from '@stores'
import { WEB } from '@constants'
import Bottom from './component/bottom'
import Extra from './component/extra'
import List from './component/list'
import TouchScroll from './component/touch-scroll'
import Header from './header'
import { useTopicPage } from './hooks'

import type { NavigationProps } from '@types'

/** 帖子 */
function Topic(props: NavigationProps) {
  const {
    id,
    $,
    scrollViewRef,
    fixedTextareaRef,
    handleDirect,
    handleFloorPress,
    handleScrollToIndexFailed,
    handleScrollTo,
    handleScrollToTop,
    handleShowFixedTextarea
  } = useTopicPage(props)
  const { scrollOffset, transitionProgress } = useHeaderScroll($)
  const [editingHeight, setEditingHeight] = useState(0)

  return (
    <Component id='screen-topic'>
      <StoreContext.Provider value={id}>
        <Page>
          <List
            editingHeight={editingHeight}
            fixedTextareaRef={fixedTextareaRef}
            forwardRef={scrollViewRef}
            scrollOffset={WEB ? undefined : scrollOffset}
            onScrollTo={handleScrollTo}
            onShowFixedTextarea={handleShowFixedTextarea}
            onScrollToIndexFailed={handleScrollToIndexFailed}
          />
          <TouchScroll onPress={handleFloorPress} />
        </Page>
        <Header
          transitionProgress={WEB ? undefined : transitionProgress}
          onScrollToTop={handleScrollToTop}
        />
        <Bottom
          fixedTextareaRef={fixedTextareaRef}
          onDirect={handleDirect}
          onEditingHeightChange={setEditingHeight}
        />
        <Extra />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(Topic)
