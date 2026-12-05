/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 22:16:42
 *
 * 验证发现页菜单构造: 用户顺序保留、新菜单插入位置、可见/隐藏分组
 */
import { MENU_MAP } from '@constants'
import { getHiddenMenus, getMenus, getVisibleMenus } from '../utils'

import type { MenuItem } from '@types'

const ALL_KEYS = Object.keys(MENU_MAP) as MenuItem['key'][]

/** 除 Open 外的全部 key, 用于构造「用户没勾选 Open」的配置 */
const WITHOUT_OPEN = ALL_KEYS.filter(key => key !== 'Open')

/** 构造菜单项 */
function menu(key: MenuItem['key']): MenuItem {
  return { key, title: key } as unknown as MenuItem
}

describe('getMenus', () => {
  it('空配置返回空菜单', () => {
    expect(getMenus([])).toEqual([])
    expect(getMenus()).toEqual([])
  })

  it('用户配置顺序优先', () => {
    const picked = WITHOUT_OPEN.slice(0, 3)
    const menus = getMenus(picked)

    expect(menus.slice(0, 3).map(({ key }) => key)).toEqual(picked)
  })

  it('没有 Open 分割点时新菜单追加在末尾', () => {
    const picked = WITHOUT_OPEN.slice(0, 2)
    const menus = getMenus(picked)

    // slice(0, -1) 会把末项挤到新菜单之后
    expect(menus.slice(0, 2).map(({ key }) => key)).toEqual(picked)
  })

  it('含 Open 时新菜单插在 Open 之前', () => {
    const menus = getMenus(['Open'])
    const openIndex = menus.findIndex(({ key }) => key === 'Open')

    expect(openIndex).toBeGreaterThan(0)
    expect(menus[0].key).not.toBe('Open')
  })

  it('未收录的 key 不进入结果, 其余菜单全量补齐', () => {
    const menus = getMenus(['不存在的 key' as never])

    expect(menus.map(({ key }) => key)).not.toContain('不存在的 key')
    expect(menus.length).toBe(ALL_KEYS.length)
  })
})

describe('getVisibleMenus / getHiddenMenus', () => {
  it('按 Open 分割可见与隐藏', () => {
    const menus = [menu('Anime'), menu('ADV'), menu('Open'), menu('More'), menu('User')]

    expect(getVisibleMenus(menus).map(({ key }) => key)).toEqual(['Anime', 'ADV'])
    expect(getHiddenMenus(menus).map(({ key }) => key)).toEqual(['User'])
  })

  it('没有 Open 时全部可见且无隐藏项', () => {
    const menus = [menu('Anime'), menu('More')]

    expect(getVisibleMenus(menus).map(({ key }) => key)).toEqual(['Anime'])
    expect(getHiddenMenus(menus)).toEqual([])
  })
})
