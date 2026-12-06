/*
 * @Author: czy0729
 * @Date: 2026-12-07 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 13:00:00
 *
 * 设置页页内搜索: 单条命中、批量映射与分组标题命中
 */
import { getGroupFilter, getShow, getShows } from '../utils'

describe('getShow', () => {
  it('空筛选词全部展示', () => {
    expect(getShow('', {})).toBe(true)
    expect(getShow('', { a: 'abc' })).toBe(true)
  })

  it('大小写不敏感', () => {
    expect(getShow('abc', { a: 'XYZ ABC' })).toBe(true)
    expect(getShow('ABC', { a: 'xyz abc' })).toBe(true)
  })

  it('一层嵌套对象的字符串也参与匹配', () => {
    expect(getShow('设置', { a: { title: '高级设置', tip: '' } })).toBe(true)
  })

  it('繁体筛选词能命中简体文本', () => {
    expect(getShow('設定', { a: '设定项' })).toBe(true)
  })

  it('未命中与非字符串值返回 false', () => {
    expect(getShow('zzz', { a: 'abc' })).toBe(false)
    expect(getShow('1', { a: 1 })).toBe(false)
    expect(getShow('x', { a: null })).toBe(false)
  })
})

describe('getShows', () => {
  const textsAll = {
    a: { title: '动画设置' },
    b: { title: '音乐设置' }
  }

  it('空筛选词时每项为 true', () => {
    expect(getShows('', textsAll)).toEqual({ a: true, b: true })
  })

  it('部分命中时返回映射', () => {
    expect(getShows('动画', textsAll)).toEqual({ a: true, b: false })
  })

  it('全部未命中返回 false', () => {
    expect(getShows('zzz', textsAll)).toBe(false)
  })
})

describe('getGroupFilter', () => {
  it('分组标题命中时不再用筛选词过滤组内项目', () => {
    expect(getGroupFilter('显示', '显示设置')).toBe('')
    expect(getGroupFilter('設定', '设定项')).toBe('')
  })

  it('标题未命中时原样返回筛选词', () => {
    expect(getGroupFilter('zzz', '显示设置')).toBe('zzz')
  })
})
