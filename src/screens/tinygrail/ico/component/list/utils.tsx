/*
 * @Author: czy0729
 * @Date: 2024-03-11 08:35:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单列表渲染与列数计算
 */
import { _ } from '@stores'
import Row from './row'
import { CARD_MIN_WIDTH } from './ds'

import type { TinygrailItem } from '@stores/tinygrail/types'

type IcoListItem = { item: TinygrailItem; index: number }

export function cardColumns() {
  return Math.max(1, Math.floor(_.window.width / CARD_MIN_WIDTH))
}

export function keyExtractor(item: TinygrailItem, index: number) {
  return String(item?.id ?? item?.monoId ?? index)
}

export function renderItem({ item, index }: IcoListItem) {
  return <Row item={item} index={index} />
}

export function renderCard({ item, index }: IcoListItem) {
  return <Row item={item} index={index} card />
}
