/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
export type Props = {
  /** 标签路由 */
  route: {
    key: string
    title?: string
  }

  /** 是否选中 */
  focused: boolean
}
