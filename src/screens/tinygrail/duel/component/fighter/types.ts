/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 大厅角色封面参数
 */
import type { DuelFighter } from '../../types'

export type Props = {
  /** 选手数据，不传表示随机对手 */
  fighter?: DuelFighter

  /** 点击切换出战圣殿，不传则不可点击 */
  onPress?: () => void
}
