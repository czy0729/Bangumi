/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import { getThemeStatusBarStyle, getTopRouteKey, resolveStatusBarStyle } from '../utils'

describe('状态栏主题映射', () => {
  it('亮色主题 RN 样式为深色文字', () => {
    expect(getThemeStatusBarStyle(false)).toBe('dark-content')
  })

  it('暗色主题 RN 样式为浅色文字', () => {
    expect(getThemeStatusBarStyle(true)).toBe('light-content')
  })
})

describe('页面声明语义解析', () => {
  it('auto 跟随主题', () => {
    expect(resolveStatusBarStyle('auto', false)).toBe('dark-content')
    expect(resolveStatusBarStyle('auto', true)).toBe('light-content')
    expect(resolveStatusBarStyle(undefined, false)).toBe('dark-content')
    expect(resolveStatusBarStyle(undefined, true)).toBe('light-content')
  })

  it('light 始终为白色文字', () => {
    expect(resolveStatusBarStyle('light', false)).toBe('light-content')
    expect(resolveStatusBarStyle('light', true)).toBe('light-content')
  })

  it('dark 始终为黑色文字', () => {
    expect(resolveStatusBarStyle('dark', false)).toBe('dark-content')
    expect(resolveStatusBarStyle('dark', true)).toBe('dark-content')
  })
})

describe('栈顶路由解析', () => {
  it('取当前 index 对应的路由', () => {
    expect(
      getTopRouteKey({
        index: 0,
        routes: [{ key: 'home' }, { key: 'subject' }]
      })
    ).toBe('home')
  })

  it('嵌套导航取最深层叶子路由', () => {
    expect(
      getTopRouteKey({
        index: 1,
        routes: [
          { key: 'tab-home' },
          {
            key: 'tab-discovery',
            state: {
              index: 0,
              routes: [{ key: 'discovery' }, { key: 'subject-1' }]
            }
          }
        ]
      })
    ).toBe('discovery')
  })

  it('无状态时返回空字符串', () => {
    expect(getTopRouteKey(undefined)).toBe('')
  })
})
