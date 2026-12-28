/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import type { Props } from '../input/types'

export type { Props }
export type { InputInstance } from '../input/legacy'

export type LayoutStyle<T> = { -readonly [K in keyof T]: T[K] }

export type LayoutOptions = Pick<Props, 'style' | 'inputStyle' | 'multiline' | 'numberOfLines'> & {
  /** 主题调整后的默认字号 */
  fontSize: number
  /** 多行文字行高比例 */
  lineHeightRatio: number
  /** 自绘清空按钮占位 */
  customClear: boolean
}

export type InputEvents = Pick<
  Props,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'onChangeText'
  | 'onFocus'
  | 'onBlur'
  | 'onSubmitEditing'
  | 'onScrollIntoViewIfNeeded'
  | 'autoFocus'
  | 'multiline'
> &
  Pick<LayoutOptions, 'customClear'>
