/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 对战栏左右选手参数
 */
import type { DuelFighter } from '../../../types'
import type { Props as RoundProps } from '../../round/types'

export type Props = Pick<RoundProps, 'progress'> & {
  /** 战损生效时刻 */
  impact: number

  /** 本回合实际血量变化 */
  delta: number

  /** 当前相对对手的血量差 */
  lead: number

  /** 交锋后双方领先关系逆转 */
  reversed: boolean

  /** 选手信息 */
  fighter: DuelFighter

  /** 是否为对手（右对齐、血条翻转） */
  enemy?: boolean

  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number
}
