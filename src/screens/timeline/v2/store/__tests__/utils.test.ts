/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:37
 *
 * 验证时间胶囊列表筛选: 默认头像过滤、18x 内容过滤、相邻日期去重
 */
// URL_DEFAULT_AVATAR 取真实常量, 避免用同名副本自证
jest.mock('@constants', () => ({
  URL_DEFAULT_AVATAR: jest.requireActual('@constants/host').URL_DEFAULT_AVATAR
}))

// 只给被测模块用到的 x18: 接真实 @utils barrel 会连带加载 proxy / ui / 网络相关模块
jest.mock('@utils', () => ({
  x18: jest.fn()
}))

import { x18 } from '@utils'
import { URL_DEFAULT_AVATAR } from '@constants'
import { deduplicateDates, filter18xContent, filterDefaultAvatar } from '../utils'

import type { TimelineItem } from '@stores/timeline/types'

const mockX18 = x18 as jest.Mock

/** 构造时间胶囊条目 */
function item(partial: Record<string, unknown> = {}): TimelineItem {
  return { ...partial } as unknown as TimelineItem
}

beforeEach(() => {
  mockX18.mockReset()
  mockX18.mockReturnValue(false)
})

describe('filterDefaultAvatar', () => {
  // 只验证「URL 含常量值即过滤」这一契约, 不代表线上头像 URL 形态已被核实
  it('默认头像用户被过滤', () => {
    expect(
      filterDefaultAvatar(
        item({ avatar: { src: `https://lain.bgm.tv/pic/user/l/1.jpg?d=${URL_DEFAULT_AVATAR}` } })
      )
    ).toBe(false)
  })

  it('自定义头像用户保留', () => {
    expect(filterDefaultAvatar(item({ avatar: { src: 'https://lain.bgm.tv/0.jpg' } }))).toBe(true)
  })

  it('无头像字段保留', () => {
    expect(filterDefaultAvatar(item())).toBe(true)
  })
})

describe('filter18xContent', () => {
  it('无第三张图时保留', () => {
    expect(filter18xContent(item())).toBe(true)
    expect(mockX18).not.toHaveBeenCalled()
  })

  it('链接不是条目时保留', () => {
    expect(
      filter18xContent(item({ p3: { url: ['https://bgm.tv/group/topic/1'], text: ['标题'] } }))
    ).toBe(true)
    expect(mockX18).not.toHaveBeenCalled()
  })

  it('命中敏感条目时过滤, 并传入条目 ID 与标题', () => {
    mockX18.mockReturnValue(true)
    const result = filter18xContent(
      item({ p3: { url: ['https://bgm.tv/subject/123'], text: ['标题'] } })
    )

    expect(result).toBe(false)
    expect(mockX18).toHaveBeenCalledWith('123', '标题')
  })

  it('未命中敏感条目时保留', () => {
    expect(
      filter18xContent(item({ p3: { url: ['https://bgm.tv/subject/123'], text: ['标题'] } }))
    ).toBe(true)
  })

  it('标题缺失时传空串而不是 undefined', () => {
    mockX18.mockReturnValue(true)

    expect(filter18xContent(item({ p3: { url: ['https://bgm.tv/subject/123'] } }))).toBe(false)
    expect(mockX18).toHaveBeenCalledWith('123', '')
  })

  it('非主站域名的链接也能取出条目 ID', () => {
    mockX18.mockReturnValue(true)

    for (const url of [
      'http://bangumi.tv/subject/123',
      'https://bgm.tv/subject/123?from=timeline',
      '/subject/123'
    ]) {
      expect(filter18xContent(item({ p3: { url: [url], text: ['标题'] } }))).toBe(false)
    }
    expect(mockX18).toHaveBeenCalledWith('123', '标题')
  })
})

describe('deduplicateDates', () => {
  it('相邻相同日期只保留第一个', () => {
    const list = [
      item({ date: '2024-05-20' }),
      item({ date: '2024-05-20' }),
      item({ date: '2024-05-19' }),
      item({ date: '2024-05-19' })
    ]
    const result = deduplicateDates(list)

    expect(result.map(({ date }) => date)).toEqual(['2024-05-20', '', '2024-05-19', ''])
    expect(result).not.toBe(list)
    expect(list.map(({ date }) => date)).toEqual([
      '2024-05-20',
      '2024-05-20',
      '2024-05-19',
      '2024-05-19'
    ])
  })

  it('相同日期不相邻时都保留', () => {
    const list = [
      item({ date: '2024-05-20' }),
      item({ date: '2024-05-19' }),
      item({ date: '2024-05-20' })
    ]

    expect(deduplicateDates(list).map(({ date }) => date)).toEqual([
      '2024-05-20',
      '2024-05-19',
      '2024-05-20'
    ])
  })

  it('缺少 date 的条目保持原样, 不被写成空串', () => {
    const list = [item(), item()]

    expect(deduplicateDates(list).map(({ date }) => date)).toEqual([undefined, undefined])
  })

  it('重复执行不再改变结果', () => {
    const list = [item({ date: '2024-05-20' }), item({ date: '2024-05-20' })]
    const once = deduplicateDates(list)

    expect(deduplicateDates(once)).toEqual(once)
  })

  it('空列表返回空数组', () => {
    expect(deduplicateDates([])).toEqual([])
  })
})
