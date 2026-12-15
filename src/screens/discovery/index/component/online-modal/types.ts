/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import type { OnlinePoint } from '@stores/discovery/types'

export type Props = {
  /** 是否显示弹窗 */
  visible: boolean

  /** 请求关闭弹窗 */
  onClose: () => void
}

export type ChartProps = {
  /** 24 小时在线人数采样点 */
  data: OnlinePoint[]
}

/** 客户端公开在线人数统计 (3 天内) */
export type BadgeCounts = {
  /** 3 天内总人数 */
  total: number

  /** 1 天内 */
  success: number

  /** 1 至 3 天 */
  warning: number
}

/** 图表上的点 */
export type ChartPoint = {
  /** 横坐标 */
  x: number

  /** 纵坐标 */
  y: number
}

/** 坐标轴时间标签 */
export type AxisLabel = {
  /** 唯一 key */
  key: number

  /** 显示文本 */
  text: string
}
