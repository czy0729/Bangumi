/*
 * @Author: czy0729
 * @Date: 2022-06-13 12:47:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 分数默认值 */
  value: number

  /** 分数选择回调 */
  onChange: (value?: number) => void
}>

/** 单颗星的图标类型 */
export type StarType = 'md-star' | 'md-star-half' | 'md-star-outline'

/** useStarGroup 入参 */
export type Options = Pick<Props, 'value' | 'onChange'>
