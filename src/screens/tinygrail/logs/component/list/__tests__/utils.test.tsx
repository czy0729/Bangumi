/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:00:00
 *
 * 验证资金日志页签与道具筛选
 */
jest.mock('../../item', () => () => null)

import { createFilteredData } from '../utils'

import type { TinygrailBalanceModel } from '@types'

function createItem(desc: string, change: number = 0): TinygrailBalanceModel {
  return {
    id: 1,
    balance: 0,
    change,
    amount: 0,
    time: '',
    charaId: 0,
    desc
  }
}

const data = {
  list: [
    createItem('使用 闪光结晶'),
    createItem('使用 混沌魔方'),
    createItem('圣殿对战购票 #12'),
    createItem('刮刮乐 #13'),
    createItem('卖出 #12', 10)
  ],
  pagination: { page: 1, pageTotal: 1 },
  _loaded: 1
}

describe('createFilteredData', () => {
  it('道具页签按 itemsType 二次过滤', () => {
    expect(createFilteredData(data, '道具', '闪光结晶').list.map(item => item.desc)).toEqual([
      '使用 闪光结晶'
    ])
  })

  it('非道具页签忽略 itemsType', () => {
    expect(createFilteredData(data, '全部', '闪光结晶').list).toHaveLength(5)
  })

  it('圣殿页签包含圣殿对战日志', () => {
    expect(createFilteredData(data, '圣殿').list.map(item => item.desc)).toEqual([
      '圣殿对战购票 #12',
      '刮刮乐 #13'
    ])
  })

  it('按页签过滤卖出日志', () => {
    expect(createFilteredData(data, '卖出').list.map(item => item.desc)).toEqual(['卖出 #12'])
  })
})
