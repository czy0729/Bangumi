/*
 * @Author: czy0729
 * @Date: 2022-08-04 15:48:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 12:00:00
 */
import type { IconfontNames, Navigation, Paths } from '@types'

/** 底部 Tab 路由名集合 (BOTTOM_TABS 名称的唯一定义来源) */
export const TAB_NAMES = ['Discovery', 'Timeline', 'Home', 'Rakuen', 'User', 'Tinygrail'] as const

/** 底部 Tab 路由名 */
export type TabName = (typeof TAB_NAMES)[number]

/** 底部 Tab 配置项 */
export type BottomTab = {
  /** 路由名 */
  name: TabName

  /** 图标 */
  icon: IconfontNames

  /** 图标大小 (缺省 24) */
  size?: number

  /** 文案 */
  label: string

  /** 是否固定显示 (true 不受 homeRenderTabs 设置控制, 恒显示) */
  fixed: boolean
}

export type State = {
  stale: boolean
  type: 'tab'
  key: string
  index: number
  history: {
    type: string
    key: string
  }[]
  routes: {
    name: Paths
    key: string
  }[]
}

export type Descriptors = {
  [key: string]: {
    navigation: object
    options: {
      tabBarVisible?: boolean
    }
  }
}

export type Props = {
  state: State
  descriptors: Descriptors
  navigation: Navigation
}
