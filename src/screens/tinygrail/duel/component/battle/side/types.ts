/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 对战栏左右选手参数
 */
import type { DuelFighter } from '../../../types'

export type Props = {
  /** 选手信息 */
  fighter: DuelFighter

  /** 是否为对手（右对齐、血条翻转） */
  enemy?: boolean

  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number
}
