/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 04:28:00
 *
 * 选择出战圣殿面板参数
 */
import type { Duel } from '../../types'

export type Props = Pick<Duel, 'hero' | 'heroes' | 'heroTotal' | 'selectHero'> & {
  /** 是否显示 */
  show: boolean

  /** 关闭面板 */
  onClose: () => void
}

export type HeroRow = {
  id: string
  items: Duel['heroes']
}
