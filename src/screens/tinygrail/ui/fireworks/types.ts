/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 烟花动画参数
 */
import type { createShow } from './ds'

export type Props = {
  show: ReturnType<typeof createShow>
  onFinish: () => void
}
