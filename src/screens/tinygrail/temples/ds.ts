/*
 * @Author: czy0729
 * @Date: 2024-12-17 15:25:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
export const EVENT = {
  id: '最近圣殿.跳转'
} as const

export const HM = ['tinygrail/temples', 'TinygrailTemples'] as const

export const TABS = [
  {
    title: '精炼排行',
    key: 'refine'
  },
  {
    title: '最新圣殿',
    key: 'last'
  }
] as const

export type TempleTabKey = (typeof TABS)[number]['key']

export const STATE = {
  page: 0
}
