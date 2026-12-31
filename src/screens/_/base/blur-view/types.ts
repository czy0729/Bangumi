/*
 * @Author: czy0729
 * @Date: 2022-06-13 08:05:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-12 07:14:19
 */
import type { SurfaceProps } from '@components/blur-layer/types'

export type Props = SurfaceProps & {
  /** 是否启用毛玻璃 */
  enabled?: boolean
}
