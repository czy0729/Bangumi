/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:36
 *
 * 验证资金日志的变化语义解析: 充能双向、买入/获得正向、冻结与默认支出、
 * 固定资产单位换算与无数量时跳过
 */
import { parseDescChange } from '../utils'

describe('parseDescChange', () => {
  it('充能拆成正负两段', () => {
    expect(parseDescChange('充能 10股 20股')).toEqual({
      type: 'ask',
      text: '-10股',
      type2: 'bid',
      text2: '+20股'
    })
  })

  it('买入 / 获得 / 获奖按正向处理', () => {
    expect(parseDescChange('买入 10股')).toEqual({ type: 'bid', text: '+10股' })
    expect(parseDescChange('获得 5股')).toEqual({ type: 'bid', text: '+5股' })
    expect(parseDescChange('获奖 3股')).toEqual({ type: 'bid', text: '+3股' })
  })

  it('固定资产使用资产单位', () => {
    expect(parseDescChange('获得 100股固定资产')).toEqual({ type: 'bid', text: '+100资产' })
  })

  it('冻结使用专用文字色, 其余按支出处理', () => {
    expect(parseDescChange('冻结 2股')).toEqual({ type: 'tinygrailText', text: '-2股' })
    expect(parseDescChange('销毁 2股')).toEqual({ type: 'ask', text: '-2股' })
  })

  it('无法解析数量时返回 null', () => {
    expect(parseDescChange('登录')).toBeNull()
    expect(parseDescChange('')).toBeNull()
  })
})
