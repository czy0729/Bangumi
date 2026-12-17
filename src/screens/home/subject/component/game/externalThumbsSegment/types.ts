/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 */
export type Props = {
  /** 来源标签文案，格式: 来源名 (数量) */
  data: string[]

  /** 当前选中的来源下标 */
  selectedIndex: number

  /** 切换来源回调 */
  onSelect: (item: string, index: number) => void

  /** 打开说明弹窗回调 */
  onInfo: () => void
}
