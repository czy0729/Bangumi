/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 条目布局选项
 */
import type { Ctx, TagOptions } from '../../types'

export type Props = Pick<Ctx, '$'> &
  Pick<TagOptions, 'list'> & {
    /** 当前选中 */
    active: boolean
  }
