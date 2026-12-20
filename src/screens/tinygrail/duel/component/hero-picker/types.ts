/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 选择出战圣殿弹窗参数
 */
import type { Duel } from '../../types'

export type Props = Pick<Duel, 'hero' | 'heroes' | 'heroTotal' | 'selectHero'> & {
  /** 关闭弹窗 */
  onClose: () => void
}
