/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 *
 * 单颗评分按钮属性
 */
import type { WithViewStyles } from '@types'
import type { StarType } from '../types'

export type Props = WithViewStyles<{
  /** 星级 (1-5), 决定与前一颗粒的间距 */
  item: number

  /** 图标类型 */
  type: StarType

  /** 点击回调 */
  onPress: () => void
}>
