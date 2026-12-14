/*
 * @Author: czy0729
 * @Date: 2022-07-30 17:34:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-29 00:00:00
 */
import type { Override } from '@types'
import type { TextProps } from '../text'

export type Props = Override<
  TextProps,
  {
    /** 高亮文字, 传数组时逐个标出所有命中位置 */
    value: string | readonly string[]

    /** 是否转简体 */
    t2s?: boolean

    /** 中文关键词整串未命中时, 是否退化为逐字匹配 */
    split?: boolean
  }
>

/** 高亮片段 */
export type Segment = {
  /** 片段文本 */
  text: string

  /** 是否命中 */
  hit: boolean
}
