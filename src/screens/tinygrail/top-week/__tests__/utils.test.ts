/*
 * @Author: czy0729
 * @Date: 2026-12-25 09:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 验证塔图挑选、名次外框色、紧凑尺寸与原名次权益文案
 */
import {
  getMoneyValue,
  getPeopleCount,
  getRankFrameTone,
  getRankRewardMessage,
  getRewardShares,
  pickTempleCover
} from '../utils'
import { getCoverLayout } from '../component/item/utils'

describe('top-week utils', () => {
  it('pickTempleCover 优先自定义塔图且不修改原数组', () => {
    const list = [
      { id: 1, cover: '//lain.bgm.tv/pic/crt/m/c6/36/a.jpg', assets: 99999 },
      { id: 2, cover: 'https://tinygrail.oss-cn-hangzhou.aliyuncs.com/cover/low.jpg', assets: 10 },
      { id: 3, cover: 'https://tinygrail.oss-cn-hangzhou.aliyuncs.com/cover/high.jpg', assets: 500 }
    ]
    expect(pickTempleCover(list)).toContain('/cover/high.jpg')
    expect(list[0].id).toBe(1)
    expect(pickTempleCover([])).toBe('')
  })

  it('getRankFrameTone 按 1 彩 / 2–3 紫 / 4–6 金 / 7–12 灰分配外框', () => {
    expect(getRankFrameTone(1)).toBe('rainbow')
    expect(getRankFrameTone(2)).toBe('violet')
    expect(getRankFrameTone(3)).toBe('violet')
    expect(getRankFrameTone(4)).toBe('gold')
    expect(getRankFrameTone(6)).toBe('gold')
    expect(getRankFrameTone(7)).toBe('silver')
    expect(getRankFrameTone(12)).toBe('silver')
  })

  it('往期人数取 Assets, 塔外金额取 Price 总额 (与塔内 Extra 不同)', () => {
    const history = {
      type: 0,
      assets: 6,
      extra: 7594992,
      price: 8794192,
      sacrifices: 0
    }
    expect(getPeopleCount(history, true)).toBe(6)
    expect(getMoneyValue(history, true)).toBe(8794192)
    expect(getMoneyValue(history, true)).not.toBe(history.extra)
  })

  it('往期 price 为 0 时金额无效 (隐藏)', () => {
    expect(
      getMoneyValue({ type: 0, assets: 6, extra: 100, price: 0, sacrifices: 0 }, true)
    ).toBeNaN()
  })

  it('本周人数取 type, 0 人时不回落 assets; 塔外金额保持总价除以股数', () => {
    const current = {
      type: 5,
      assets: 11003,
      extra: 10401200,
      price: 400,
      sacrifices: 0
    }
    expect(getPeopleCount(current)).toBe(5)
    expect(getPeopleCount({ type: 0, assets: 11003 })).toBe(0)
    expect(getMoneyValue(current)).toBeCloseTo(10401200 / 11003)
  })

  it('本周 type 为 0 时仍走均拍价, 往期带非零 type 仍取 Price 总额', () => {
    const current = {
      type: 0,
      assets: 11003,
      extra: 10401200,
      price: 400,
      sacrifices: 0
    }
    const history = {
      type: 5,
      assets: 6,
      extra: 7594992,
      price: 8794192,
      sacrifices: 0
    }
    expect(getMoneyValue(current)).toBeCloseTo(10401200 / 11003)
    expect(getMoneyValue(history, true)).toBe(8794192)
  })

  it('getCoverLayout 按原三档拼格输出紧凑塔图尺寸与遮罩高度', () => {
    const lg = getCoverLayout('lg', 375)
    const md = getCoverLayout('md', 375)
    const cell = getCoverLayout('xs', 375)

    expect(lg.width).toBeLessThanOrEqual(128)
    expect(md.width).toBeLessThanOrEqual(104)
    expect(cell.width).toBeLessThanOrEqual(84)
    expect(lg.height).toBe(Math.round(lg.width * (4 / 3)))
    expect(lg.shadeHeight).toBeGreaterThanOrEqual(30)
    expect(cell.itemHeight).toBeGreaterThan(cell.height)
    expect(md.badgeHeight).toBe(lg.badgeHeight)
    expect(cell.badgeHeight).toBe(lg.badgeHeight)
  })

  it('getRewardShares 与权益文案保持原口径', () => {
    expect([1, 2, 3, 4, 5, 6, 12].map(getRewardShares)).toEqual([
      2000, 1500, 1000, 500, 450, 400, 100
    ])
    expect(getRankRewardMessage(1)).toBe(
      '增发 2000股\n拍卖失败时资金不会返还\n不参与分红\n参与大乐透'
    )
    expect(getRankRewardMessage(7)).toBe('增发 350股\n参与分红\n取消参与大乐透')
  })
})