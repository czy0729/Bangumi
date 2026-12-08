/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:25:00
 *
 * 我的页菜单跳转: 自己 / 他人 / netaba / 埋点
 */
jest.mock('@utils', () => ({
  open: jest.fn()
}))

jest.mock('@constants', () => ({
  HOST_NETABA: 'https://netaba.test',
  TEXT_MENU_BLOGS_SELF: '我的日志',
  TEXT_MENU_CATALOGS_SELF: '我的目录',
  TEXT_MENU_CHARACTER_SELF: '我的角色',
  TEXT_MENU_FRIEND: 'TA的好友',
  TEXT_MENU_FRIEND_SELF: '我的好友',
  TEXT_MENU_NETABA: 'TA的netaba.re',
  TEXT_MENU_NETABA_SELF: '我的netaba.re',
  TEXT_MENU_REV_FRIEND: 'TA的好友请求',
  TEXT_MENU_REV_FRIEND_SELF: '我的好友请求',
  TEXT_MENU_USER_TIMELINE_SELF: '我的时间胶囊',
  TEXT_MENU_WORDCLOUD_SELF: '我的词云',
  TEXT_MENU_ZONE_SELF: '我的空间'
}))

import { open } from '@utils'
import { t } from '@utils/fetch'
import {
  TEXT_MENU_BLOGS_SELF,
  TEXT_MENU_CATALOGS_SELF,
  TEXT_MENU_CHARACTER_SELF,
  TEXT_MENU_FRIEND,
  TEXT_MENU_FRIEND_SELF,
  TEXT_MENU_NETABA,
  TEXT_MENU_NETABA_SELF,
  TEXT_MENU_REV_FRIEND,
  TEXT_MENU_REV_FRIEND_SELF,
  TEXT_MENU_USER_TIMELINE_SELF,
  TEXT_MENU_WORDCLOUD_SELF,
  TEXT_MENU_ZONE_SELF
} from '@constants'
import { handleMenuPopoverPress, handleSettingPress, handleUserTimelinePress } from '../utils'

import type { Navigation } from '@types'
import type { MenuLabel } from '../types'

const mockOpen = open as jest.Mock
const mockT = t as jest.Mock

function createNavigation() {
  return { push: jest.fn() }
}

const user = { id: 7, userId: '130000', username: 'u1' }
const userWithoutUsername = { id: 7, userId: '130000', username: undefined }

beforeEach(() => {
  jest.clearAllMocks()
})

describe('handleMenuPopoverPress', () => {
  it('自己的空间 / 好友 / 角色 / 目录 / 日志', () => {
    const navigation = createNavigation()

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_ZONE_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Zone', { userId: '130000' })

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_FRIEND_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Friends')

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_REV_FRIEND_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Friends', { type: 'rev' })

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_CHARACTER_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Character')

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_CATALOGS_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Catalogs')

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_BLOGS_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Blogs')
  })

  it('词云 / 时间胶囊优先用 username, 缺失时回退 userId', () => {
    const navigation = createNavigation()

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_WORDCLOUD_SELF, user)
    expect(navigation.push).toHaveBeenLastCalledWith('WordCloud', { userId: 'u1' })

    handleMenuPopoverPress(
      navigation as unknown as Navigation,
      TEXT_MENU_USER_TIMELINE_SELF,
      userWithoutUsername
    )
    expect(navigation.push).toHaveBeenLastCalledWith('UserTimeline', { userId: '130000' })
  })

  it('netaba 用系统浏览器打开', () => {
    const navigation = createNavigation()

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_NETABA_SELF, user)
    expect(mockOpen).toHaveBeenLastCalledWith('https://netaba.test/user/7')

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_NETABA, user)
    expect(mockOpen).toHaveBeenLastCalledWith('https://netaba.test/user/7')
    expect(navigation.push).not.toHaveBeenCalled()
  })

  it('他人菜单用 id 作为 userId', () => {
    const navigation = createNavigation()

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_FRIEND, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Friends', { userId: 7 })

    handleMenuPopoverPress(navigation as unknown as Navigation, TEXT_MENU_REV_FRIEND, user)
    expect(navigation.push).toHaveBeenLastCalledWith('Friends', { userId: 7, type: 'rev' })
  })

  it('未知项不跳转, 但仍上报埋点', () => {
    const navigation = createNavigation()
    const unknown = '未知' as unknown as MenuLabel

    handleMenuPopoverPress(navigation as unknown as Navigation, unknown, user)

    expect(navigation.push).not.toHaveBeenCalled()
    expect(mockOpen).not.toHaveBeenCalled()
    expect(mockT).toHaveBeenCalledWith('我的.右上角菜单', { key: unknown })
  })
})

describe('handleUserTimelinePress', () => {
  it('普通跳转用 username 回退 id', () => {
    const navigation = createNavigation()

    handleUserTimelinePress(navigation as unknown as Navigation, {
      id: 7,
      nickname: '昵称',
      paramsUserId: undefined,
      username: 'u1'
    })

    expect(navigation.push).toHaveBeenCalledWith('Milestone', { userId: 'u1' })
    expect(mockT).toHaveBeenCalledWith('我的.跳转', { to: 'Milestone' })
  })

  it('带 paramsUserId 时额外传 nickname', () => {
    const navigation = createNavigation()

    handleUserTimelinePress(navigation as unknown as Navigation, {
      id: 7,
      nickname: '昵称',
      paramsUserId: 'u1',
      username: 'u1'
    })

    expect(navigation.push).toHaveBeenCalledWith('Milestone', {
      userId: 'u1',
      userName: '昵称'
    })
  })
})

describe('handleSettingPress', () => {
  it('跳转设置页并上报埋点', () => {
    const navigation = createNavigation()

    handleSettingPress(navigation as unknown as Navigation)

    expect(navigation.push).toHaveBeenCalledWith('Setting')
    expect(mockT).toHaveBeenCalledWith('我的.跳转', { to: 'Setting' })
  })
})
