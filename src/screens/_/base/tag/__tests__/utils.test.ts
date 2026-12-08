/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:35:42
 *
 * 验证标签文字类型映射: 语义值到主题类型的映射表、显式类型优先与激活态文字类型
 */
// select 是主题层的亮暗挑选: 默认返回浅色分支, 需要时可在用例内改写实现
jest.mock('@stores', () => ({
  _: {
    select: jest.fn((light: string, dark: string) => light || dark)
  }
}))

import { _ } from '@stores'
import { getTagType, getType } from '../utils'

const mockSelect = _.select as jest.Mock

beforeEach(() => {
  mockSelect.mockClear()
  mockSelect.mockImplementation((light: string, dark: string) => light || dark)
})

describe('getType', () => {
  it('条目类型与角色类型共用一套映射', () => {
    expect(getType('动画')).toBe('main')
    expect(getType('主角')).toBe('main')
    expect(getType('书籍')).toBe('primary')
    expect(getType('配角')).toBe('primary')
    expect(getType('游戏')).toBe('success')
    expect(getType('生效')).toBe('success')
  })

  it('动画化 / 音乐 / 客串 / H 归为警告', () => {
    expect(getType('动画化')).toBe('warning')
    expect(getType('音乐')).toBe('warning')
    expect(getType('客串')).toBe('warning')
    expect(getType('H')).toBe('warning')
  })

  it('收藏状态区分想 / 已 / 在 / 搁置', () => {
    expect(getType('想看')).toBe('mainActive')
    expect(getType('看过')).toBe('warningActive')
    expect(getType('在看')).toBe('primaryActive')
    expect(getType('搁置')).toBe('waitActive')
    expect(getType('抛弃')).toBe('waitActive')
    expect(getType('只读')).toBe('waitActive')
  })

  it('停用为危险色, 未知值返回空串', () => {
    expect(getType('停用')).toBe('danger')
    expect(getType('不存在')).toBe('')
  })

  it.each([
    ['想读', 'mainActive'],
    ['想听', 'mainActive'],
    ['想玩', 'mainActive'],
    ['已收藏', 'mainActive'],
    ['读过', 'warningActive'],
    ['听过', 'warningActive'],
    ['玩过', 'warningActive'],
    ['在读', 'primaryActive'],
    ['在听', 'primaryActive'],
    ['在玩', 'primaryActive']
  ])('%s 归为 %s', (label, expected) => {
    expect(getType(label as never)).toBe(expected)
  })
})

describe('getTagType', () => {
  it('显式类型优先于语义值', () => {
    expect(getTagType('warning', '动画')).toEqual({
      tagType: 'warning',
      isActive: false,
      textType: 'sub'
    })
  })

  it('无显式类型时按语义值推导', () => {
    expect(getTagType(undefined, '动画')).toEqual({
      tagType: 'main',
      isActive: false,
      textType: 'sub'
    })
  })

  it('激活态使用高亮文字', () => {
    expect(getTagType(undefined, '看过')).toEqual({
      tagType: 'warningActive',
      isActive: true,
      textType: 'plain'
    })
  })

  it('类型与语义值都未命中时回退 plain', () => {
    expect(getTagType(undefined, '不存在')).toEqual({
      tagType: 'plain',
      isActive: false,
      textType: 'sub'
    })
  })

  it('plain 状态的文字类型仍为 sub', () => {
    expect(getTagType('plain', '不存在')).toEqual({
      tagType: 'plain',
      isActive: false,
      textType: 'sub'
    })
  })
})

describe('主题层传参', () => {
  it('激活态取 plain / desc', () => {
    getTagType(undefined, '看过')

    expect(mockSelect).toHaveBeenCalledWith('plain', 'desc')
  })

  it('非激活态取 sub 与标签类型', () => {
    getTagType('warning', '动画')

    expect(mockSelect).toHaveBeenCalledWith('sub', 'warning')
  })

  it('plain 类型取 sub / sub', () => {
    getTagType('plain', '不存在')

    expect(mockSelect).toHaveBeenCalledWith('sub', 'sub')
  })

  it('深色分支按 (浅色, 深色) 顺序取具体值', () => {
    mockSelect.mockImplementation((light: string, dark: string) => dark || light)

    // 激活态取 desc
    expect(getTagType(undefined, '看过').textType).toBe('desc')
    // 非激活态取标签自身类型
    expect(getTagType('warning', '动画').textType).toBe('warning')
    // plain 仍取 sub
    expect(getTagType('plain', '不存在').textType).toBe('sub')
  })
})
