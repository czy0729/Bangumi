/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 */
import type { CLUSTERS } from './ds'
import type { useSunflower } from './hooks'

export type ClusterProps = {
  /** 花丛布局 */
  cluster: (typeof CLUSTERS)[number]

  /** 云层与花田风力 */
  motion: ReturnType<typeof useSunflower>
}
