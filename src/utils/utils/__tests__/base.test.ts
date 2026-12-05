/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证缓存 key 拼装: 空值不参与, 0 与 false 保留, 顺序即 key 顺序
 */
import { createItemKey } from '../base'

describe('createItemKey', () => {
  it('以 | 连接并保持参数顺序', () => {
    expect(createItemKey(['anime', 'rank', '日期'])).toBe('anime|rank|日期')
  })

  it('忽略 undefined / null / 空串', () => {
    expect(createItemKey(['anime', undefined, '', null, '2024'])).toBe('anime|2024')
  })

  it('保留 0 与 false, 避免与「未传」撞键', () => {
    // filter(Boolean) 会把它们一起丢掉, 导致 0 页与未传页码命中同一份缓存
    expect(createItemKey(['anime', 0])).toBe('anime|0')
    expect(createItemKey(['anime', 0])).not.toBe(createItemKey(['anime']))
    expect(createItemKey(['anime', false])).toBe('anime|false')
  })

  it('全为空时返回空串', () => {
    expect(createItemKey([])).toBe('')
    expect(createItemKey([undefined, '', null])).toBe('')
  })

  it('数字与字符串同值产出相同 key', () => {
    expect(createItemKey([1, '2'])).toBe(createItemKey(['1', 2]))
  })
})
