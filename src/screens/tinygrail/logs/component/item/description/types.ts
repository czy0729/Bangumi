/*
 * @Author: czy0729
 * @Date: 2026-12-26 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:00:00
 *
 * 资金日志描述参数
 */
export type Props = {
  /** 描述 */
  desc: string

  /** 关联角色 Id */
  relatedId: number

  /** 点击角色链接前回调 */
  onLinkPress?: () => void
}
