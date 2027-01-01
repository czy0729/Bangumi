/*
 * @Author: czy0729
 * @Date: 2019-05-25 22:03:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-22 05:59:28
 */
import { observer } from 'mobx-react'
import { Component } from '@components/component'
import { Page } from '@components/page'
import { BlurViewBottomTab, BlurViewRoot } from '@_/base/blur-view-layout'
import { Login } from '@_/base/login'
import { _, StoreContext, userStore } from '@stores'
import Extra from './component/extra'
import Options from './component/options'
import { useUserPage } from './hooks'
import Scroll from './scroll'

import type { NavigationProps, ReactNode } from '@types'

/** 时光机 */
function User(props: NavigationProps) {
  const { id, $ } = useUserPage(props)

  let el: ReactNode

  // 自己并且没登录
  if (!$.usersInfo.id && !userStore.isLogin) {
    el = <Login style={_.container.plain} />
  } else {
    const elScroll: ReactNode = !!$.state._loaded && <Scroll />

    // 来自于别人的空间
    if ($.params.userId) {
      el = elScroll
    } else {
      // 来自时光机
      el = (
        <BlurViewRoot>
          {elScroll}
          <BlurViewBottomTab />
        </BlurViewRoot>
      )
    }
  }

  return (
    <Component id='screen-user'>
      <StoreContext.Provider value={id}>
        <Page statusBar='light'>{el}</Page>
        <Extra />
        <Options />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(User)
