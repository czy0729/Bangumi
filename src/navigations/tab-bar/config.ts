/*
 * @Author: czy0729
 * @Date: 2022-03-10 02:30:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 23:20:21
 */
import { BOTTOM_TAB_LABEL } from '@constants/data/tab'

import type { BottomTab } from './types'

/**
 * 底部 Tab 结构与顺序配置 (文案见 constants/data/tab)
 *  - 顺序即展示顺序 (bottom-tab-navigator 按此派生屏幕挂载)
 *  - fixed: true 不受 homeRenderTabs 设置控制, 恒显示
 *  - 不用 as const 推导: strictNullChecks 关闭时含 undefined 值的属性会被推导为 any
 */
export const BOTTOM_TABS: BottomTab[] = [
  {
    name: 'Discovery',
    icon: 'home',
    size: 19,
    label: BOTTOM_TAB_LABEL.Discovery,
    fixed: false
  },
  {
    name: 'Timeline',
    icon: 'md-access-time',
    size: 21,
    label: BOTTOM_TAB_LABEL.Timeline,
    fixed: false
  },
  {
    name: 'Home',
    icon: 'md-star-outline',
    size: undefined,
    label: BOTTOM_TAB_LABEL.Home,
    fixed: true
  },
  {
    name: 'Rakuen',
    icon: 'md-chat-bubble-outline',
    size: 19,
    label: BOTTOM_TAB_LABEL.Rakuen,
    fixed: false
  },
  {
    name: 'User',
    icon: 'md-person-outline',
    size: undefined,
    label: BOTTOM_TAB_LABEL.User,
    fixed: true
  },
  {
    name: 'Tinygrail',
    icon: 'trophy',
    size: 19,
    label: BOTTOM_TAB_LABEL.Tinygrail,
    fixed: false
  }
]

/** 按路由名索引的显示配置 (TabBar 渲染用) */
export const TAB_CONFIG_BY_NAME: { [key: string]: BottomTab } = Object.fromEntries(
  BOTTOM_TABS.map(item => [item.name, item])
)
