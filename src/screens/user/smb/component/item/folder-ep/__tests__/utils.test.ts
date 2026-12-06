/*
 * @Author: czy0729
 * @Date: 2026-12-07 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 15:00:00
 *
 * 文件名猜测章节: 集数、特殊类型关键词与缓存
 */
import { getEp } from '../utils'

describe('getEp', () => {
  it('空输入返回 [null, 空串]', () => {
    expect(getEp('')).toEqual([null, ''])
  })

  it('解析普通集数', () => {
    expect(getEp('12.mkv')?.[0]).toBe(12)
  })

  it('识别特别篇关键词', () => {
    expect(getEp('[ed]')?.[1]).toBe('ed')
    expect(getEp('xxx ncop.mkv')?.[1]).toBe('op')
    expect(getEp('[sp]')?.[1]).toBe('sp')
  })

  it('多个关键词命中时取表中第一个', () => {
    // ' ncop' 在关键词表中先于 '[sp', 删掉 break 会被后者覆盖
    expect(getEp('ncop [sp]')?.[1]).toBe('op')
  })

  it('重复调用返回缓存中的同一引用', () => {
    expect(getEp('12.mkv')).toBe(getEp('12.mkv'))
  })
})
