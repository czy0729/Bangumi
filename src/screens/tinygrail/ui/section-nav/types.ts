/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 页内分区导航参数
 */
export type SectionNavProps<T extends string> = {
  /** 分区列表 */
  sections: readonly T[]

  /** 当前选中分区 */
  current: T

  /** 需要在标题前画分隔线的分区 */
  dividerBefore?: readonly T[]

  /** 最大宽度 */
  maxWidth?: number

  /** 选择分区 */
  onSelect: (section: T) => void
}
