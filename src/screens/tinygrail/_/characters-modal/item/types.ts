/*
 * @Author: czy0729
 * @Date: 2025-05-03 19:08:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import type { PickItem } from '../types'

export type Props = Pick<
  PickItem,
  'level' | 'name' | 'assets' | 'sacrifices' | 'refine'
> & {
  /** 展示形态: 圣殿卡网格 / 角色行 */
  mode?: 'temple' | 'character'
  type: string
  src?: string
  extra?: string
  /** 是否为当前选中项 */
  selected?: boolean

  /** 角色行第二行展示要素 */
  focus?: 'dividend' | 'stock' | 'starForce' | 'none'

  /** 是否因等级规则未达标而弱化 */
  dimmed?: boolean
  /** 网格卡片外宽 */
  width?: number
  item: PickItem
  onPress: (item: PickItem) => void
}
