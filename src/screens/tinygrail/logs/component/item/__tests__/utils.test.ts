/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:35
 *
 * 验证资金日志条目: 长描述换行、成交均价计算与跳转目标映射
 */
jest.mock('@utils/fetch', () => ({
  t: jest.fn()
}))

import { t } from '@utils/fetch'
import { calculatePricePerShare, getOnPress, insertNewlineBeforeSecondBracket } from '../utils'

const mockT = t as jest.Mock

describe('insertNewlineBeforeSecondBracket', () => {
  it('第二个「前插入换行', () => {
    expect(insertNewlineBeforeSecondBracket('「a」「b」')).toBe('「a」\n「b」')
  })

  it('不足两个「时原样返回', () => {
    expect(insertNewlineBeforeSecondBracket('「a」b')).toBe('「a」b')
    expect(insertNewlineBeforeSecondBracket('纯文本')).toBe('纯文本')
  })

  it('超长描述不处理', () => {
    const text = `${'「a」'.repeat(15)}`
    expect(insertNewlineBeforeSecondBracket(text)).toBe(text)
  })

  it('长度恰好 40 时不处理', () => {
    const text = `${'「a」'.repeat(13)}x`
    expect(text).toHaveLength(40)
    expect(insertNewlineBeforeSecondBracket(text)).toBe(text)
  })
})

describe('calculatePricePerShare', () => {
  it('按股数计算成交均价', () => {
    expect(calculatePricePerShare('成交 46股', 92)).toBe('成交均价 ₵2.00')
  })

  it('非成交描述返回空串', () => {
    expect(calculatePricePerShare('挂单', 100)).toBe('')
  })

  it('缺少股数返回空串', () => {
    expect(calculatePricePerShare('成交', 100)).toBe('')
  })

  it('0 股返回空串, 与其它失败分支一致', () => {
    expect(calculatePricePerShare('成交 0股', 100)).toBe('')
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
