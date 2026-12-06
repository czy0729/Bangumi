/*
 * @Author: czy0729
 * @Date: 2026-12-07 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 14:00:00
 *
 * 反代帖子: 接口条目转推荐项与分页计算
 */
import { getPagination, toRecommendTopics } from '../utils'

describe('toRecommendTopics', () => {
  it('按推荐项结构映射字段', () => {
    const list: any = [
      {
        id: 1,
        title: '反代分享',
        createdAt: 0,
        replyCount: 3,
        content: '正文',
        group: { name: 'slug', title: '小组名' },
        creator: { username: 'u', nickname: '昵称', avatar: { medium: 'a.jpg' } }
      }
    ]

    expect(toRecommendTopics(list)).toEqual([
      {
        id: 1,
        title: '反代分享',
        similarity: 0,
        url: '/group/topic/1',
        group_slug: 'slug',
        created_at: new Date(0).toISOString(),
        reply_count: 3,
        group_name: '小组名',
        user_username: 'u',
        user_nickname: '昵称',
        user_avatar: 'a.jpg',
        content: '正文'
      }
    ])
  })

  it('嵌套字段缺失时回退为空串', () => {
    const result = toRecommendTopics([{ id: 2, title: 't', createdAt: 0, replyCount: 0 } as any])

    expect(result[0]).toMatchObject({
      group_slug: '',
      group_name: '',
      user_username: '',
      user_nickname: '',
      user_avatar: '',
      content: ''
    })
  })
})

describe('getPagination', () => {
  it('整页加载时按条数换算', () => {
    expect(getPagination(20, 50)).toEqual({ page: 1, pageTotal: 3 })
    expect(getPagination(40, 50)).toEqual({ page: 2, pageTotal: 3 })
  })

  it('没有更多时 pageTotal 等于 page', () => {
    expect(getPagination(20, 20)).toEqual({ page: 1, pageTotal: 1 })
    expect(getPagination(0, 0)).toEqual({ page: 0, pageTotal: 0 })
  })
})
