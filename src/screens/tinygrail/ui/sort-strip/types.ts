/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import type { Props as ToolBarProps } from '../tool-bar/types'

export type Props = Pick<ToolBarProps, 'sort' | 'direction'> &
  Required<Pick<ToolBarProps, 'data' | 'onSortPress' | 'onSortLongPress'>>
