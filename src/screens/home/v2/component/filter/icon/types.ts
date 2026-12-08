/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import type { Props as FilterProps } from '../types'

export type Props = Pick<FilterProps, 'length'> & {
  /** 仅在输入框为空且未聚焦时展示 */
  show: boolean
}
