/*
 * @Author: czy0729
 * @Date: 2026-12-08 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 23:40:00
 *
 * 两站收藏状态 / 集数 / 评分 / 简评的可同步判定
 */
import { getSelectComment, getSelectEp, getSelectScore, getSelectStatus } from '../utils'

describe('getSelectStatus', () => {
  it('本地状态比导入状态靠后时需要同步', () => {
    expect(getSelectStatus(2, '想看')).toEqual({ select: true, value: 2 })
    expect(getSelectStatus(1, '想看')).toEqual({ select: false, value: 1 })
  })

  it('导入状态为看过 / 在看时不覆盖', () => {
    // bgm 的 2 / 3 与 bili 的语义相反, 先在内部互换再判定
    expect(getSelectStatus(3, '看过').select).toBe(false)
    expect(getSelectStatus(2, '看过').select).toBe(false)
    expect(getSelectStatus(1, '在看').select).toBe(false)
  })

  it('本地状态支持数字字符串, 导入状态支持 value 字符串', () => {
    expect(getSelectStatus('2', '想看')).toEqual({ select: true, value: 2 })
    expect(getSelectStatus(2, 'wish')).toEqual({ select: true, value: 2 })
    expect(getSelectStatus(3, 'collect').select).toBe(false)
  })

  it('缺省入参不选中', () => {
    expect(getSelectStatus().select).toBe(false)
    expect(getSelectStatus('', '').select).toBe(false)
  })
})

describe('getSelectEp', () => {
  it('按「N话」解析本地进度', () => {
    expect(getSelectEp('更新至12话', 10)).toEqual({ select: true, value: 12 })
    expect(getSelectEp('12话', '12')).toEqual({ select: false, value: 12 })
  })

  it('没有「N话」文本时视为 0', () => {
    expect(getSelectEp(3, 2)).toEqual({ select: false, value: 0 })
    expect(getSelectEp('', 0).select).toBe(false)
  })
})

describe('getSelectScore', () => {
  it('导入无评分且本地有评分时需要同步', () => {
    expect(getSelectScore(8, 0)).toEqual({ select: true, value: 8 })
    expect(getSelectScore('8', '0')).toEqual({ select: true, value: 8 })
  })

  it('双方都有评分或都为空时不选中', () => {
    expect(getSelectScore(8, 6).select).toBe(false)
    expect(getSelectScore(0, 0).select).toBe(false)
  })
})

describe('getSelectComment', () => {
  it('导入无简评且本地有简评时需要同步', () => {
    expect(getSelectComment('好评', '')).toEqual({ select: true, value: '好评' })
  })

  it('导入已有简评或本地为空不选中', () => {
    expect(getSelectComment('', '好评').select).toBe(false)
    expect(getSelectComment(0, '').select).toBe(false)
  })
})
