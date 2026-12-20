/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 招式主题色
 */
import { _ } from '@stores'

/** 按招式取主题色 */
export function getMoveColor(move: number) {
  if (move === 0) return _.colorAsk
  if (move === 1) return _.colorTinygrailPrimary
  if (move === 2) return _.colorBid
  return _.colorTinygrailText
}
