/*
 * @Author: czy0729
 * @Date: 2026-12-07 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 18:00:00
 *
 * 小圣杯条目点击路由: 各入口的目标页面与参数
 */
jest.mock('@utils/fetch', () => ({
  t: jest.fn()
}))

import { t } from '@utils/fetch'
import { getOnPress } from '../utils'

const mockT = t as jest.Mock

/** 构造导航替身 */
function createNav() {
  return { push: jest.fn() } as any
}

beforeEach(() => {
  mockT.mockClear()
})

describe('getOnPress', () => {
  it('K线跳交易页', () => {
    const nav = createNav()
    getOnPress(123, 'K线', nav)()

    expect(nav.push).toHaveBeenCalledWith('TinygrailTrade', {
      monoId: 'character/123',
      _props: undefined
    })
  })

  it('买入 / 卖出带上方向参数', () => {
    const nav = createNav()
    getOnPress(123, '买入', nav)()
    getOnPress(123, '卖出', nav)()

    expect(nav.push).toHaveBeenNthCalledWith(1, 'TinygrailDeal', {
      monoId: 'character/123',
      type: 'bid',
      _props: undefined
    })
    expect(nav.push).toHaveBeenNthCalledWith(2, 'TinygrailDeal', {
      monoId: 'character/123',
      type: 'asks',
      _props: undefined
    })
  })

  it('资产重组跳献祭页', () => {
    const nav = createNav()
    getOnPress(123, '资产重组', nav)()

    expect(nav.push).toHaveBeenCalledWith('TinygrailSacrifice', {
      monoId: 'character/123',
      _props: undefined
    })
  })

  it('带 eventId 时发送埋点', () => {
    const nav = createNav()
    getOnPress(123, 'K线', nav, '小圣杯.跳转', { from: 'list' })()

    expect(mockT).toHaveBeenCalledWith('小圣杯.跳转', {
      to: 'TinygrailTrade',
      monoId: 123,
      from: 'list'
    })
  })

  it('传入已带前缀的 id 不会重复拼接', () => {
    const nav = createNav()
    getOnPress('character/123', 'K线', nav, '小圣杯.跳转')()

    expect(nav.push).toHaveBeenCalledWith('TinygrailTrade', {
      monoId: 'character/123',
      _props: undefined
    })
    // 埋点与路由口径一致, 上报裸 id
    expect(mockT).toHaveBeenCalledWith('小圣杯.跳转', {
      to: 'TinygrailTrade',
      monoId: '123'
    })
  })

  it('未知入口不跳转也不埋点', () => {
    const nav = createNav()
    getOnPress(123, '未知', nav, '小圣杯.跳转')()

    expect(nav.push).not.toHaveBeenCalled()
    expect(mockT).not.toHaveBeenCalled()
  })
})
