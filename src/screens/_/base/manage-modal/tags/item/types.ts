/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 06:30:00
 *
 * 单个标签按钮属性
 */
export type Props = {
  /** 标签名 */
  name: string

  /** 使用次数 (我的标签没有) */
  count?: string

  /** 是否已选中 */
  isSelected: boolean

  /** 切换回调 */
  onToggle: (name: string) => void
}
