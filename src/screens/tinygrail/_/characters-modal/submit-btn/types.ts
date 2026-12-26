/*
 * @Author: czy0729
 * @Date: 2026-07-24 23:19:58
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-07-24 23:19:58
 */
export type Props = {
  canSubmit?: boolean
  isFishEye?: boolean
  isStarBreak?: boolean
  loading?: boolean
  onSubmit?: (...args: unknown[]) => unknown
}
