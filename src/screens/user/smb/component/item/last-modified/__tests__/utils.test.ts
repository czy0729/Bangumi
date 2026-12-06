/*
 * @Author: czy0729
 * @Date: 2026-12-07 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 13:00:00
 *
 * SMB 修改时间文案: 各档位边界与未来时间
 */
import { timeAgo } from '../utils'

describe('timeAgo', () => {
  beforeAll(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-12-07T12:00:00Z'))
  })

  afterAll(() => {
    jest.useRealTimers()
  })

  it('秒 / 分钟 / 小时 / 天的边界', () => {
    expect(timeAgo('2026-12-07T11:59:01Z')).toBe('59秒前')
    expect(timeAgo('2026-12-07T11:59:00Z')).toBe('1分钟前')
    expect(timeAgo('2026-12-07T11:00:00Z')).toBe('1小时前')
    expect(timeAgo('2026-12-06T12:00:00Z')).toBe('1天前')
  })

  it('月与年按月份差计算', () => {
    expect(timeAgo('2026-09-07T12:00:00Z')).toBe('3月前')
    expect(timeAgo('2025-12-07T12:00:00Z')).toBe('1年前')
  })

  it('未来时间显示刚刚, 不出现负数', () => {
    expect(timeAgo('2026-12-07T12:00:05Z')).toBe('刚刚')
  })
})
