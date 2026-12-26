/*
 * @Author: czy0729
 * @Date: 2025-05-02 17:29:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import type { ListEmpty } from '@types'
import type { PickItem } from '../types'

export type Props = {
  source: ListEmpty<PickItem>
  /** 展示形态: 圣殿塔卡 / 角色行 */
  variant: 'temple' | 'character'

  /** 角色行展示要素 */
  characterFocus?: 'dividend' | 'starForce' | 'fantasy'
  /** 是否显示搜索入口 */
  searchable?: boolean
  filter: string
  text: string
  selected: PickItem

  /** 是否因等级规则未达标而弱化 */
  isDimmed?: (item: PickItem) => boolean
  sortType?: 'price' | 'value' | ''
  onFilter: (filter: string) => void
  onChangeText: (text: string) => void
  onSelect: (item: PickItem) => void
  onSubmitEditing?: () => void
  onToggleSort?: (type: string) => void
}
