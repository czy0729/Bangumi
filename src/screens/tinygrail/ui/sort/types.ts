/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 排序下拉入口参数
 */
import type { PopoverProps } from '@components/popover'
import type { WithViewStyles } from '@types'

export type SortProps<Data extends readonly string[]> = WithViewStyles<{
  /** 可选排序项 */
  data: Data

  /** 当前排序项 */
  value: Data[number]

  /** 选择排序项 */
  onSelect: PopoverProps<Data>['onSelect']
}>
