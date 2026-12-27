/*
 * @Author: czy0729
 * @Date: 2022-06-13 12:47:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分按钮组属性与手势状态
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 分数默认值 */
  value: number

  /** 分数选择回调 */
  onChange: (value?: number) => void
}>

/** useStarGroup 入参 */
export type Options = Pick<Props, 'value' | 'onChange'>

/** 单次评分手势 */
export type Touch = {
  /** 起点横坐标 */
  x: number

  /** 起点纵坐标 */
  y: number

  /** 预览分数，未滑动时为空 */
  preview?: number

  /** 上次轻触反馈的时间 */
  feedbackAt: number
}
