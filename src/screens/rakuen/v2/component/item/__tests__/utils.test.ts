/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:27
 *
 * 验证帖子条目解析: 头像取用户 ID、帖子 ID、回复数、小组判定与屏蔽分支
 */
jest.mock('@stores', () => ({
  rakuenStore: {
    setting: {},
    blockUserIds: []
  }
}))

jest.mock('@utils', () => ({
  getIsBlocked: jest.fn(),
  getIsBlockedUser: jest.fn()
}))

jest.mock('@constants', () => ({
  IMG_DEFAULT_AVATAR: 'default-avatar'
}))

// 只关心阈值语义, 断开 ds → 页面 ds → 常量的依赖链
jest.mock('../ds', () => ({
  AD_REPLIES_COUNT: 3
}))

import { rakuenStore } from '@stores'
import { getIsBlocked, getIsBlockedUser } from '@utils'
import { IMG_DEFAULT_AVATAR } from '@constants'
import { AD_REPLIES_COUNT } from '../ds'
import { getIsGroup, getReplyCount, getTopicId, getUserId, isTopicBlocked } from '../utils'

const mockGetIsBlocked = getIsBlocked as jest.Mock
const mockGetIsBlockedUser = getIsBlockedUser as jest.Mock

/** 替身 store 需要可写, 真实类型里是只读 computed */
const store = rakuenStore as unknown as {
  setting: Record<string, unknown>
  blockUserIds: string[]
}

/** 构造 isTopicBlocked 的完整入参 */
function args(partial: { avatar?: string; replyCount?: number } = {}) {
  return [
    '标题',
    '小组',
    '用户',
    '1',
    partial.avatar || 'https://lain.bgm.tv/pic/user/l/1.jpg',
    partial.replyCount ?? 10,
    'group/1',
    0
  ] as const
}

beforeEach(() => {
  mockGetIsBlocked.mockReset()
  mockGetIsBlocked.mockReturnValue(false)
  mockGetIsBlockedUser.mockReset()
  mockGetIsBlockedUser.mockReturnValue(false)
  store.setting = {}
  store.blockUserIds = []
})

describe('getUserId', () => {
  it('从头像地址取出用户 ID', () => {
    expect(getUserId('https://lain.bgm.tv/pic/user/l/000/00/00/123.jpg?r=1')).toBe('123')
  })

  it('无匹配返回 undefined', () => {
    expect(getUserId('https://lain.bgm.tv/pic/user/l/noavatar.png')).toBeUndefined()
  })
})

describe('getTopicId', () => {
  it('去掉路由前缀', () => {
    expect(getTopicId('/rakuen/topic/group/123')).toBe('group/123')
  })

  it('空值返回空串', () => {
    expect(getTopicId()).toBe('')
  })
})

describe('getReplyCount', () => {
  it('取文本中的首段数字', () => {
    expect(getReplyCount('12 replies')).toBe(12)
    expect(getReplyCount('(+3)')).toBe(3)
  })

  it('无数字返回 0', () => {
    expect(getReplyCount('')).toBe(0)
    expect(getReplyCount('abc')).toBe(0)
  })
})

describe('getIsGroup', () => {
  it('按 topicId 是否带 group 前缀判定', () => {
    expect(getIsGroup('group/1')).toBe(true)
    expect(getIsGroup('subject/1')).toBe(false)
    expect(getIsGroup()).toBe(false)
  })
})

// 本组只覆盖布尔组合与短路顺序: 屏蔽判定本身由 @utils 的 getIsBlocked / getIsBlockedUser 负责
describe('isTopicBlocked', () => {
  it('关键词命中即屏蔽, 并把关键词表与 uuid 传下去', () => {
    store.setting = { blockKeywords: ['转载'] }
    mockGetIsBlocked.mockReturnValueOnce(true)

    expect(isTopicBlocked(...args())).toBe(true)
    expect(mockGetIsBlocked).toHaveBeenCalledWith(['转载'], '标题', 'Rakuen|group/1|0')
    // 关键词已命中, 不再检查小组与用户
    expect(mockGetIsBlocked).toHaveBeenCalledTimes(1)
    expect(mockGetIsBlockedUser).not.toHaveBeenCalled()
  })

  it('小组命中即屏蔽', () => {
    store.setting = { blockGroups: ['小组'] }
    mockGetIsBlocked.mockReturnValueOnce(false).mockReturnValueOnce(true)

    expect(isTopicBlocked(...args())).toBe(true)
    expect(mockGetIsBlocked).toHaveBeenLastCalledWith(['小组'], '小组', 'Rakuen|group/1|0')
    expect(mockGetIsBlockedUser).not.toHaveBeenCalled()
  })

  it('屏蔽用户命中即屏蔽', () => {
    store.blockUserIds = ['1']
    mockGetIsBlockedUser.mockReturnValueOnce(true)

    expect(isTopicBlocked(...args())).toBe(true)
    expect(mockGetIsBlockedUser).toHaveBeenCalledWith(['1'], '用户', '1', 'Rakuen|group/1|0')
  })

  it('默认头像且回复数低于门槛时屏蔽', () => {
    store.setting = { isBlockDefaultUser: true }

    expect(isTopicBlocked(...args({ avatar: IMG_DEFAULT_AVATAR, replyCount: 0 }))).toBe(true)
    // 回复数刚好卡在门槛前 1 条仍应屏蔽
    expect(
      isTopicBlocked(...args({ avatar: IMG_DEFAULT_AVATAR, replyCount: AD_REPLIES_COUNT - 1 }))
    ).toBe(true)
    expect(
      isTopicBlocked(...args({ avatar: IMG_DEFAULT_AVATAR, replyCount: AD_REPLIES_COUNT }))
    ).toBe(false)
    // 非默认头像不参与本条判定
    expect(isTopicBlocked(...args({ avatar: 'https://x/1.jpg', replyCount: 0 }))).toBe(false)
  })

  it('开关关闭时不按默认头像屏蔽', () => {
    store.setting = { isBlockDefaultUser: false }

    expect(isTopicBlocked(...args({ avatar: IMG_DEFAULT_AVATAR, replyCount: 0 }))).toBe(false)
  })

  it('都未命中时保留', () => {
    store.setting = { isBlockDefaultUser: false }

    expect(isTopicBlocked(...args())).toBe(false)
  })
})
