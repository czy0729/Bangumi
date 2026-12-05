/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证游戏条目检索: 平台/类别/标签/年份/分级口径, 未收录候选静默不命中, max 缓存键
 */
jest.mock('../../cache', () => ({
  ensureRecordLimit: jest.fn()
}))

// utils barrel 会连带加载 reanimated (ESM), 这里只接被测模块用到的导出
jest.mock('../../index', () => ({
  getTimestamp: () => 1000000,
  isArray: (value: unknown) => Array.isArray(value)
}))

jest.mock('../../thirdParty/protobuf', () => ({
  decode: jest.fn(),
  get: jest.fn()
}))

import { get } from '../../thirdParty/protobuf'
import { init, search } from '../game'
import { GAME_CATE, GAME_PLATFORM, GAME_TAGS } from '../game/ds'

import type { CompressedItem } from '../game/types'

/** pl / ta / tg / d / p 存的都是候选下标, x: 1 为限制级 */
const ITEMS = [
  { id: 1, en: '2011-04-01', pl: [0], ta: [0], tg: [0], d: [0], p: [0], x: 1 },
  { id: 2, en: '2000-05-01', pl: [1], ta: [1], x: 0 },
  { id: 3, en: '1999-12-31' }
] as unknown as CompressedItem[]

beforeAll(async () => {
  ;(get as jest.Mock).mockReturnValue(ITEMS)
  await init()
})

describe('game search', () => {
  it('平台、类别、标签按下标包含判定', () => {
    expect(search({ platform: GAME_PLATFORM[0] }).list).toEqual([0])
    expect(search({ cate: GAME_CATE[0] }).list).toEqual([0])
    expect(search({ tag: GAME_TAGS[0] }).list).toEqual([0])
  })

  it('未收录的平台/类别/标签/开发商/发行商静默不命中', () => {
    expect(search({ platform: '不存在的平台' as never }).list).toEqual([])
    expect(search({ cate: '不存在的类别' as never }).list).toEqual([])
    expect(search({ tag: '不存在的标签' as never }).list).toEqual([])
    expect(search({ dev: '不存在的开发商' as never }).list).toEqual([])
    expect(search({ pub: '不存在的发行商' as never }).list).toEqual([])
  })

  it('「2000以前」只匹配 2000 与四位数早年', () => {
    expect(search({ year: '2000以前' }).list).toEqual([1, 2])
  })

  it('分级三态与未知值', () => {
    expect(search({ x: '限制' }).list).toEqual([0])
    expect(search({ x: '未知' }).list).toEqual([1, 2])
    expect(search({ x: '全部' as never }).list).toEqual([])
  })

  it('max 参与缓存键, 不同上限不复用', () => {
    expect(search({}, 2).list).toEqual([0, 1])
    expect(search({}, 1).list).toEqual([0])
  })
})
