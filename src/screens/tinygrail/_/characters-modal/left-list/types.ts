/*
 * @Author: czy0729
 * @Date: 2025-05-02 16:41:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import type { ListEmpty } from '@types'
import type { PickItem } from '../types'

export type Props = {
  source: ListEmpty<PickItem>
  /** 展示形态: 圣殿塔卡 / 角色行 */
  variant: 'temple' | 'character'

  /** 圣殿网格每行卡片数 */
  columns?: number

  /** 隐藏卡片名称下方说明行 */
  hideExtra?: boolean

  /** 是否显示搜索入口 */
  searchable?: boolean
  filter: string
  text: string
  selected: PickItem

  /** 是否因等级规则未达标而弱化 */
  isDimmed?: (item: PickItem) => boolean
  onFilter: (filter: string) => void
  onChangeText: (text: string) => void
  onSelect: (item: PickItem) => void
}
