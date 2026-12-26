/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:35
 *
 * 验证资金日志条目: 描述解析与跳转目标映射
 */
jest.mock('@utils/fetch', () => ({
  t: jest.fn()
}))

import { t } from '@utils/fetch'
import {
  collectCharacterIds,
  getDuelLogText,
  getMonoOnPress,
  getOnPress,
  parseCharacterSegments
} from '../utils'

const mockT = t as jest.Mock

describe('getDuelLogText', () => {
  it('移除圣殿对战请求号', () => {
    expect(getDuelLogText(`圣殿对战购票 ${'a'.repeat(32)} #12`, 1)).toBe('圣殿对战购票 #12')
    expect(getDuelLogText(`圣殿对战超时退款 ${'b'.repeat(32)}`, 1)).toBe('圣殿对战超时退款')
  })

  it('充能日志补全被消耗角色', () => {
    expect(getDuelLogText('圣殿对战充能 #12', 34)).toBe('圣殿对战充能 #34 → #12')
    expect(getDuelLogText('圣殿对战充能 #12', 0)).toBe('圣殿对战充能 #12')
    expect(getDuelLogText('圣殿对战充能 #34 → #12', 34)).toBe('圣殿对战充能 #34 → #12')
  })

  it('非圣殿对战原样返回', () => {
    expect(getDuelLogText('卖出 #12', 34)).toBe('卖出 #12')
  })
})

describe('parseCharacterSegments', () => {
  it('按 #id 拆分文本', () => {
    expect(parseCharacterSegments('圣殿对战充能 #34 → #12')).toEqual([
      { text: '圣殿对战充能 ' },
      { text: '#34', id: '34' },
      { text: ' → ' },
      { text: '#12', id: '12' }
    ])
  })

  it('没有角色链接时返回整段文本', () => {
    expect(parseCharacterSegments('卖出「a」')).toEqual([{ text: '卖出「a」' }])
  })

  it('带出 #id 后的角色名', () => {
    expect(parseCharacterSegments('使用 #12「测试角色」')).toEqual([
      { text: '使用 ' },
      { text: '#12「测试角色」', id: '12', name: '测试角色' }
    ])
  })
})

describe('collectCharacterIds', () => {
  it('收集所有描述中的角色 Id 并去重', () => {
    expect(
      collectCharacterIds([
        { desc: `圣殿对战购票 ${'a'.repeat(32)} #12`, charaId: 1 },
        { desc: '圣殿对战充能 #12', charaId: 34 },
        { desc: '卖出 #99', charaId: 99 }
      ])
    ).toEqual([12, 34, 99])
  })

  it('描述无 #id 的买卖日志回退关联角色', () => {
    expect(
      collectCharacterIds([{ desc: '买入 10股', charaId: 5 }, { desc: '分红', charaId: 6 }])
    ).toEqual([5])
  })
})

describe('getMonoOnPress', () => {
  it('跳转人物页并带角色名', () => {
    const navigation = { push: jest.fn() } as unknown as Parameters<typeof getOnPress>[2]
    getMonoOnPress('12', '「测试角色」', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('Mono', {
      monoId: 'character/12',
      _name: '「测试角色」'
    })
    expect(mockT).toHaveBeenCalledWith('资金日志.跳转', { to: 'Mono', monoId: '12' })
  })

  it('无角色名时不传 _name', () => {
    const navigation = { push: jest.fn() } as unknown as Parameters<typeof getOnPress>[2]
    getMonoOnPress('12', '', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('Mono', { monoId: 'character/12' })
  })
})

describe('getOnPress', () => {
  /** 生产侧传的是从描述里解析出的纯 id, 入参类型却标成 MonoId (带 character/ 前缀) */
  const charaId = '1' as unknown as Parameters<typeof getOnPress>[0]

  /** 构造只记录 push 的导航替身 */
  function createNavigation() {
    return { push: jest.fn() } as unknown as Parameters<typeof getOnPress>[2]
  }

  it('买入跳转时带上方向参数', () => {
    const navigation = createNavigation()
    getOnPress(charaId, '买入', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('TinygrailDeal', {
      monoId: 'character/1',
      type: 'bid'
    })
    expect(mockT).toHaveBeenCalledWith('资金日志.跳转', { to: 'TinygrailDeal', monoId: '1' })
  })

  it('卖出使用 asks 方向', () => {
    const navigation = createNavigation()
    getOnPress(charaId, '卖出', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('TinygrailDeal', {
      monoId: 'character/1',
      type: 'asks'
    })
  })

  it('带前缀的 MonoId 不会拼出双重前缀', () => {
    const navigation = createNavigation()
    getOnPress('character/1' as Parameters<typeof getOnPress>[0], 'K线', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('TinygrailTrade', { monoId: 'character/1' })
    // 埋点上报裸 id
    expect(mockT).toHaveBeenCalledWith('资金日志.跳转', { to: 'TinygrailTrade', monoId: '1' })
  })

  it('资产重组跳转献祭页', () => {
    const navigation = createNavigation()
    getOnPress(charaId, '资产重组', navigation)()

    expect(navigation.push).toHaveBeenCalledWith('TinygrailSacrifice', { monoId: 'character/1' })
  })

  it('未识别动作不跳转', () => {
    const navigation = createNavigation()
    getOnPress(charaId, '未知', navigation)()

    expect(navigation.push).not.toHaveBeenCalled()
  })
})
