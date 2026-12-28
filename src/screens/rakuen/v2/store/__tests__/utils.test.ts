/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 验证超展开列表工具: 筛选与黑名单过滤、两类数据源映射、回复类型解析、分页换算与合并去重
 */
jest.mock('@stores', () => ({
  systemStore: { setting: {} },
  userStore: { isLimit: false },
  rakuenStore: { setting: {}, blockUserIds: [] }
}))

jest.mock('@constants', () => ({
  URL_DEFAULT_AVATAR: jest.requireActual('@constants/host').URL_DEFAULT_AVATAR,
  IMG_DEFAULT_AVATAR: 'default-avatar'
}))

jest.mock('@utils/app/subject', () => ({
  findSubjectCn: (jp: string) => jp
}))

// 屏蔽命中后的埋点上报走异步任务, 测试里替换为无副作用桩
jest.mock('@utils/async', () => ({
  syncRakuenStore: () => ({
    trackBlocked: jest.fn(),
    trackBlockedUser: jest.fn()
  })
}))

// 分页断言依赖固定页长, 断开 ds 对页面常量的依赖
jest.mock('../ds', () => ({
  WATAAME_LIMIT: 20,
  AD_REPLIES_COUNT: 3
}))

import { rakuenStore, systemStore, userStore } from '@stores'
import {
  filterRakuenList,
  getDataSourceKey,
  getReplyCount,
  getReplySource,
  getTopicId,
  getUserId,
  getWataamePagination,
  hasMoreWataame,
  isMyReplyType,
  isReplyType,
  isValidReplySource,
  isWataameType,
  mapGroupTopics,
  mapReplies,
  mergeWataame
} from '../utils'

import type { RakuenItem } from '@stores/rakuen/types'
import type { Wataame } from '../ds'

const store = systemStore as unknown as { setting: Record<string, unknown> }
const user = userStore as unknown as { isLimit: boolean }
const rakuen = rakuenStore as unknown as {
  setting: Record<string, unknown>
  blockUserIds: string[]
}

/** 构造超展开列表项 */
function item(partial: Partial<RakuenItem> = {}): RakuenItem {
  return {
    href: '/rakuen/topic/group/1',
    title: '',
    group: '',
    userName: '',
    userId: '',
    avatar: '',
    replies: '',
    ...partial
  } as RakuenItem
}

beforeEach(() => {
  store.setting = {}
  user.isLimit = false
  rakuen.setting = {}
  rakuen.blockUserIds = []
})

describe('条目解析工具', () => {
  it('从头像地址取出用户 ID', () => {
    expect(getUserId('https://lain.bgm.tv/pic/user/l/000/00/00/123.jpg?r=1')).toBe('123')
  })

  it('无匹配返回 undefined', () => {
    expect(getUserId('https://lain.bgm.tv/pic/user/l/noavatar.png')).toBeUndefined()
  })

  it('去掉路由前缀得到帖子 ID', () => {
    expect(getTopicId('/rakuen/topic/group/123')).toBe('group/123')
    expect(getTopicId()).toBe('')
  })

  it('取回复数文本中的首段数字, 无数字返回 0', () => {
    expect(getReplyCount('12 replies')).toBe(12)
    expect(getReplyCount('(+3)')).toBe(3)
    expect(getReplyCount('')).toBe(0)
    expect(getReplyCount('abc')).toBe(0)
  })
})

describe('filterRakuenList', () => {
  it('全关时原样返回同一数组', () => {
    const list = [item({ avatar: '/icon.jpg' })]

    expect(filterRakuenList(list)).toBe(list)
  })

  it('屏蔽默认头像用户', () => {
    store.setting = { filterDefault: true }

    const list = [
      item({ avatar: 'https://lain.bgm.tv/icon.jpg' }),
      item({ avatar: 'https://a.jpg' })
    ]
    expect(filterRakuenList(list)).toHaveLength(1)
  })

  it('18x 关键字不区分大小写', () => {
    store.setting = { filter18x: true }

    const list = [item({ group: 'GALGAME' }), item({ group: '普通小组' })]
    expect(filterRakuenList(list).map(({ group }) => group)).toEqual(['普通小组'])
  })

  it('英文小组名不被 18x 关键词误伤', () => {
    store.setting = { filter18x: true }

    // 关键词改为词首匹配后, legal / Portugal 不应再被当成 18x
    expect(filterRakuenList([item({ group: 'legal' }), item({ group: 'Portugal' })])).toHaveLength(
      2
    )
  })

  it('过滤保持剩余项的相对顺序, 且重复过滤结果不变', () => {
    store.setting = { filterDefault: true }
    const list = [
      item({ href: '/a', avatar: '/icon.jpg' }),
      item({ href: '/b', avatar: 'https://a.jpg' }),
      item({ href: '/c', avatar: '/icon.jpg' }),
      item({ href: '/d', avatar: 'https://b.jpg' })
    ]

    const once = filterRakuenList(list)
    expect(once.map(({ href }) => href)).toEqual(['/b', '/d'])
    expect(filterRakuenList(once)).toEqual(once)
  })

  it('限制用户强制启用两项筛选', () => {
    user.isLimit = true

    const list = [
      item({ avatar: '/icon.jpg' }),
      item({ group: '里番' }),
      item({ group: '正常', avatar: 'https://a.jpg' })
    ]
    expect(filterRakuenList(list)).toHaveLength(1)
  })

  it('黑名单关键字命中时剔除, 其余保留', () => {
    rakuen.setting = { blockKeywords: ['转载'] }
    const list = [item({ href: '/a', title: '转载帖' }), item({ href: '/b', title: '普通帖' })]

    expect(filterRakuenList(list).map(({ href }) => href)).toEqual(['/b'])
  })

  it('屏蔽小组与绝交用户命中时剔除', () => {
    rakuen.setting = { blockGroups: ['钓鱼'] }
    rakuen.blockUserIds = ['坏用户@123']
    const list = [
      item({ href: '/a', group: '钓鱼' }),
      item({ href: '/b', userName: '坏用户', userId: '123' }),
      item({ href: '/c', userName: '坏用户', userId: '456' }),
      item({ href: '/d', userName: '路人', userId: '789' })
    ]

    expect(filterRakuenList(list).map(({ href }) => href)).toEqual(['/c', '/d'])
  })

  it('默认头像广告仅在开关开启且回复数低于门槛时剔除', () => {
    const list = [
      item({ href: '/a', avatar: 'default-avatar', replies: '0' }),
      item({ href: '/b', avatar: 'default-avatar', replies: '3' }),
      item({ href: '/c', avatar: 'https://a.jpg', replies: '0' })
    ]

    expect(filterRakuenList(list)).toHaveLength(3)

    rakuen.setting = { isBlockDefaultUser: true }
    expect(filterRakuenList(list).map(({ href }) => href)).toEqual(['/b', '/c'])
  })

  it('未命中黑名单时保持原数组引用', () => {
    rakuen.setting = { blockKeywords: ['转载'] }
    rakuen.blockUserIds = ['坏用户@123']
    const list = [item({ href: '/a', title: '普通帖', userName: '路人', userId: '789' })]

    expect(filterRakuenList(list)).toBe(list)
  })
})

describe('回复类型解析', () => {
  it('识别「我回复」类型并解析来源', () => {
    expect(isReplyType('subject_reply')).toBe(true)
    expect(isReplyType('mono_reply_character')).toBe(true)
    expect(isReplyType('all_hot')).toBe(false)
    expect(getReplySource('mono_reply_character')).toBe('character')
    expect(getReplySource('unknown')).toBe('')
  })

  it('需要登录的类型包含 all_reply_ 前缀', () => {
    expect(isMyReplyType('ep_reply')).toBe(true)
    expect(isMyReplyType('all_reply_blog')).toBe(true)
    expect(isMyReplyType('all_hot')).toBe(false)
  })

  it('数据源 key 与有效性判定', () => {
    expect(getDataSourceKey('all_hot')).toBe('hot')
    expect(getDataSourceKey('all_reply_group')).toBe('group')
    expect(getDataSourceKey('all')).toBe('')
    expect(isWataameType('all_hot')).toBe(true)
    expect(isWataameType('all')).toBe(false)
    expect(isValidReplySource('blog')).toBe(true)
    expect(isValidReplySource('hot')).toBe(false)
  })
})

describe('mapGroupTopics', () => {
  it('剥离高亮标记, 缺失字段走回退', () => {
    const [first] = mapGroupTopics([
      {
        id: 10,
        title: '\uE000标题\uE001',
        group: { name: 'g1' },
        creator: { id: 3, username: 'u1' }
      } as never
    ])

    expect(first.group).toBe('g1')
    expect(first.groupHref).toBe('/group/g1')
    expect(first.userName).toBe('u1')
    expect(first.title).toBe('标题')
  })

  it('映射字段并把毫秒时间归一为秒', () => {
    const [first] = mapGroupTopics([
      {
        id: 9,
        title: '标题',
        replyCount: 12,
        createdAt: 1700000000000,
        group: { title: '小组', name: 'g1' },
        creator: { id: 3, nickname: '用户', avatar: { small: 'https://a.jpg' } }
      } as never
    ])

    expect(first).toMatchObject({
      group: '小组',
      groupHref: '/group/g1',
      avatar: 'https://a.jpg',
      userId: '3',
      userName: '用户',
      title: '标题',
      href: '/rakuen/topic/group/9',
      replies: '12',
      epoch: 1700000000,
      _placeholder: false
    })
  })

  it('没有头像时标记占位并保留空字段', () => {
    const [first] = mapGroupTopics([{ id: 1, group: { name: 'g' } } as never])

    expect(first._placeholder).toBe(true)
    expect(first.avatar).toBe('')
    expect(first.href).toBe('/rakuen/topic/group/1')
    expect(first.epoch).toBe(0)
  })

  it('非数组入参返回空列表', () => {
    expect(mapGroupTopics(undefined)).toEqual([])
    expect(mapGroupTopics(null as never)).toEqual([])
  })
})

describe('mapReplies', () => {
  it('同一讨论保留较新一条', () => {
    const list = mapReplies([
      { source: 'group', containerID: 1, containerTitle: '旧', createdAt: 1700000000 },
      { source: 'group', containerID: 1, containerTitle: '新', createdAt: 1700009999 },
      { source: 'group', containerID: 2, containerTitle: 'C' }
    ] as never)

    // 同一讨论按 createdAt 取较新一条, 展示位置仍按首次出现
    expect(list.map(({ title }) => title)).toEqual(['新', 'C'])
  })

  it('按来源拼接链接, 未知来源回落 subject', () => {
    const list = mapReplies([
      { source: 'episode', containerID: 5 },
      { source: 'unknown', containerID: 6 }
    ] as never)

    expect(list.map(({ href }) => href)).toEqual(['/rakuen/topic/ep/5', '/rakuen/topic/subject/6'])
  })

  it('后出现但更旧的条目不替换首条', () => {
    const list = mapReplies([
      { source: 'group', containerID: 1, containerTitle: '新', createdAt: 1700009999 },
      { source: 'group', containerID: 1, containerTitle: '旧', createdAt: 1700000000 }
    ] as never)

    expect(list.map(({ title }) => title)).toEqual(['新'])
  })

  it('createdAt 相同时保留首条', () => {
    const list = mapReplies([
      { source: 'group', containerID: 1, containerTitle: '首条', createdAt: 1700000000 },
      { source: 'group', containerID: 1, containerTitle: '同秒', createdAt: 1700000000 }
    ] as never)

    // 相等时用 > 而非 >=, 同秒两条保留先出现的一条
    expect(list.map(({ title }) => title)).toEqual(['首条'])
  })

  it('缺少标题时用 ID 兜底, 并跳过无 containerID 的条目', () => {
    const list = mapReplies([{ source: 'group', containerID: 7 }, { source: 'group' }] as never)

    expect(list).toHaveLength(1)
    expect(list[0].title).toBe('#7')
    expect(list[0].replies).toBe('')
  })
})

describe('getWataamePagination', () => {
  it('按已拉取条数换算页码', () => {
    expect(getWataamePagination(100, 0)).toEqual({ page: 1, pageTotal: 5 })
    expect(getWataamePagination(100, 60)).toEqual({ page: 3, pageTotal: 5 })
  })

  it('非整页偏移向上取整', () => {
    expect(getWataamePagination(100, 21)).toEqual({ page: 2, pageTotal: 5 })
  })

  it('偏移超过总数时页数不小于当前页', () => {
    // 越界后页码继续增长是当前实现, 未与 UI 侧核对分页钳制口径
    expect(getWataamePagination(100, 120)).toEqual({ page: 6, pageTotal: 6 })
  })

  it('总数未知时页数等于当前页', () => {
    expect(getWataamePagination(0, 0)).toEqual({ page: 1, pageTotal: 1 })
  })
})

describe('hasMoreWataame', () => {
  it('已拉取条数小于总数时还能加载', () => {
    expect(hasMoreWataame({ _offset: 10, _total: 20 } as Wataame)).toBe(true)
    expect(hasMoreWataame({ _offset: 20, _total: 20 } as Wataame)).toBe(false)
    expect(hasMoreWataame({} as Wataame)).toBe(false)
  })
})

describe('mergeWataame', () => {
  it('空链接的条目不被互相合并', () => {
    // 空链接无法作为唯一标识, 不能参与去重
    expect(mergeWataame([item({ href: '' }), item({ href: '' })], [])).toHaveLength(2)
  })

  it('合并保持既有顺序且幂等', () => {
    const previous = [item({ href: '/a' }), item({ href: '/b' })]
    const next = [item({ href: '/c' })]

    expect(mergeWataame(previous, next).map(({ href }) => href)).toEqual(['/a', '/b', '/c'])
    expect(mergeWataame(mergeWataame(previous, next), next)).toEqual(mergeWataame(previous, next))
  })

  it('按链接去重且保留先出现的一条', () => {
    const previous = [item({ href: '/a', title: '旧' }), item({ href: '/b' })]
    const next = [item({ href: '/a', title: '新' }), item({ href: '/c' })]

    const result = mergeWataame(previous, next)
    expect(result.map(({ href }) => href)).toEqual(['/a', '/b', '/c'])
    expect(result[0].title).toBe('旧')
  })
})
