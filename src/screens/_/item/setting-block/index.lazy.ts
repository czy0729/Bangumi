/*
 * @Author: czy0729
 * @Date: 2024-08-02 20:50:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { lazy } from 'react'

export const ItemSettingBlock = Object.assign(lazy(() => import('./index')), {
  Item: lazy(() => import('./item')),
  Chip: lazy(() => import('./chip')),
  Filters: lazy(() => import('./filters')),
  Section: lazy(async () => ({ default: (await import('./filters')).Section }))
})
export type { IItemSettingBlock, ItemSettingBlockItemProps, ItemSettingBlockProps } from './types'
