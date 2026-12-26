/*
 * @Author: czy0729
 * @Date: 2022-11-11 07:02:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-04 18:10:10
 */
import { getStorage, setStorage } from '@utils'
import { ITEMS_NOTIFY, ITEMS_TYPE, NAMESPACE } from './ds'

import type { PickItem } from './types'

function getNamespace(title?: string) {
  const type = title ? ITEMS_TYPE[title as keyof typeof ITEMS_TYPE] : ''
  return type ? `${NAMESPACE}:${type}` : NAMESPACE
}

export function setLocal(title: string | undefined, state: object) {
  return setStorage(getNamespace(title), state)
}

/** 道具消耗文案 (取规则说明中的消耗行) */
export function getItemCost(title?: string) {
  const message = title
    ? ITEMS_NOTIFY[title as keyof typeof ITEMS_NOTIFY]?.message
    : undefined
  const line = message?.find(item => item.startsWith('消耗：'))
  return line ? line.replace(/^消耗：/, '') : ''
}

/** 道具消耗的固定资产数量 */
export function getItemAssetCost(title?: string) {
  const match = getItemCost(title).match(/^(\d+)/)
  return match ? Number(match[1]) : 0
}

/** 星光碎片等级倍率 */
export function stardustRate(fromLevel: number, toLevel: number) {
  if (fromLevel + 1 >= toLevel) return 1
  return Math.min(32, 2 ** (toLevel - fromLevel - 1))
}

export type LocalState = Partial<{
  leftFilter: string
  leftSelected: PickItem
  leftText: string
  rightFilter: string
  rightSelected: PickItem
  rightText: string
  rightSortType: 'price' | 'value' | ''
}>

export function getLocal(title?: string): Promise<LocalState> {
  return getStorage(getNamespace(title))
}

/** 取等级 */
export function lv(item: { cLevel?: number; level?: number }): number {
  return item.cLevel || item.level || 1
}

/** 取排名 */
export function rk(item: { rank?: number }): number {
  return item.rank || 501
}

/** 取头像 */
export function cover(item: { cover?: string; icon?: string }): string {
  return item.cover || item.icon || ''
}

/** 取活股 */
export function assets(item: { state?: number; assets?: number }): number {
  return item.state || item.assets || 0
}

/** 取精炼 */
export function refine(item: { refine?: number }): number {
  return item.refine || 0
}

/** 取补充数量 */
export function charge(item: { sacrifices?: number; assets?: number }): number {
  return (item.sacrifices || 0) - (item.assets || 0)
}

/** 判断文字颜色 */
export function bottomTextType(changeText: string = ''): 'bid' | 'ask' {
  return changeText?.includes('+') ? 'bid' : 'ask'
}
