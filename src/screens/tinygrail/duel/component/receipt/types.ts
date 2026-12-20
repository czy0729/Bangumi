/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 奖励明细参数
 */
import type { DuelRecord } from '../../types'

export type Props = Pick<DuelRecord, 'bonus' | 'fee' | 'held' | 'net'>
