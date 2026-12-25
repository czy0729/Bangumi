/*
 * @Author: czy0729
 * @Date: 2026-12-25 09:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import type { TinygrailTopWeekItem } from '@types'

type Base = Pick<
  TinygrailTopWeekItem,
  'assets' | 'extra' | 'id' | 'level' | 'name' | 'price' | 'rank' | 'sacrifices' | 'type'
>

export type Props = Base & {
  /** 塔图封面 */
  cover?: string

  /** 排名变化 (仅本周提供) */
  rankChange?: TinygrailTopWeekItem['rankChange']

  /** 是否往期数据 */
  history?: boolean
}