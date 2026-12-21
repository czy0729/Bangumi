/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 文字导航项参数
 */
export type Props = {
  /** 标题文本 */
  label: string

  /** 是否选中 */
  selected: boolean

  /** 是否禁用 */
  disabled?: boolean

  /** 点击切换 */
  onPress: () => void
}
