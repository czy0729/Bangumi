/*
 * @Author: czy0729
 * @Date: 2026-12-08 23:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 23:50:00
 *
 * 备份页导入项的可同步判定: 状态 / 话数 / 评分 / 标签 / 简评
 */
import {
  getSelectComment,
  getSelectEp,
  getSelectScore,
  getSelectStatus,
  getSelectTags
} from '../utils'

describe('getSelectStatus', () => {
  it('双方为空或相等时不选中', () => {
    expect(getSelectStatus('', '')).toEqual({ select: false, value: '' })
    expect(getSelectStatus('看过', '看过')).toEqual({ select: false, value: '看过' })
  })

  it('不同状态选中导入的一方', () => {
    expect(getSelectStatus('在看', '看过')).toEqual({ select: true, value: '看过' })
  })

  it('跨站状态文案归一 (读 / 玩 / 听 → 看) 后相等', () => {
    expect(getSelectStatus('看过', '读过').select).toBe(false)
    expect(getSelectStatus('在看', '在玩').select).toBe(false)
    expect(getSelectStatus('看过', '听过').select).toBe(false)
  })

  it('首尾空白不参与比较', () => {
    expect(getSelectStatus(' 看过 ', '看过').select).toBe(false)
  })

  it('0 与空串视为不同值', () => {
    expect(getSelectStatus('0', '')).toEqual({ select: true, value: '' })
    expect(getSelectStatus('0', '0').select).toBe(false)
  })
})

describe('getSelectEp', () => {
  it('本地进度大于导入进度时选中', () => {
    expect(getSelectEp('更新至12话', 10)).toEqual({ select: true, value: 12 })
  })

  it('数字与数字字符串等价', () => {
    expect(getSelectEp('12话', '12')).toEqual({ select: false, value: 12 })
  })

  it('没有「N话」文本时视为 0', () => {
    expect(getSelectEp(3, 2)).toEqual({ select: false, value: 0 })
    expect(getSelectEp('', 0).select).toBe(false)
  })
})

describe('getSelectScore', () => {
  it('导入无评分且本地有评分时选中', () => {
    expect(getSelectScore(8, 0)).toEqual({ select: true, value: 8 })
    expect(getSelectScore('8', '')).toEqual({ select: true, value: 8 })
  })

  it('双方都有评分或都为空时不选中', () => {
    expect(getSelectScore(8, '6').select).toBe(false)
    expect(getSelectScore('', '8').select).toBe(false)
    expect(getSelectScore('0', '').select).toBe(false)
  })
})

describe('getSelectTags', () => {
  it('导入无标签且本地有标签时选中', () => {
    expect(getSelectTags('原创,治愈', '')).toEqual({ select: true, value: '原创,治愈' })
  })

  it('导入已有标签或本地为空不选中', () => {
    expect(getSelectTags('', '原创').select).toBe(false)
    expect(getSelectTags('', '').select).toBe(false)
  })
})

describe('getSelectComment', () => {
  it('导入无简评且本地有简评时选中', () => {
    expect(getSelectComment('好评', '')).toEqual({ select: true, value: '好评' })
  })

  it('导入已有简评或本地为空不选中', () => {
    expect(getSelectComment('', '好评').select).toBe(false)
    expect(getSelectComment('', '').select).toBe(false)
  })
})
