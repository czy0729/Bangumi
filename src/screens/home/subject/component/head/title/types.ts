/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
export type Props = {
  /** 原文标题 */
  top: string

  /** 显示标题 */
  bottom: string

  /** 副标题 */
  topsString: string

  /** 年份或连载时间段 */
  year: string

  /** 主标题字号 */
  size: number

  /** 副标题字号 */
  topSize: number

  /** 是否有系列信息 */
  hasSeries: boolean

  /** 是否显示副标题 */
  showSubtitle: boolean

  /** 复制标题 */
  onCopy: (text: string) => void
}
