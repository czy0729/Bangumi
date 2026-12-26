/*
 * @Author: czy0729
 * @Date: 2026-07-24 23:17:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:50:00
 */
import type { ReactElement } from 'react'
import type { ListEmpty } from '@types'
import type { PickItem } from '../types'

export type Row = {
  id: string
  items: PickItem[]
}

export type Props = {
  data?: ListEmpty<PickItem>
  /** grid 圣殿卡网格 / row 单列角色行 */
  variant?: 'grid' | 'row'

  /** grid 每行卡片数, 默认 2 */
  columns?: number
  renderItem: (item: PickItem, cardWidth: number) => ReactElement
}
