/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 作品布局选项
 */
import type { Ctx, WorksOptions } from '../../types'

export type Props = Pick<Ctx, '$'> &
  Pick<WorksOptions, 'list'> & {
    /** 当前选中 */
    active: boolean
  }
