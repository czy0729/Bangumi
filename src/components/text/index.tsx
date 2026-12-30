/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31
 *
 * Text 公共入口，旧版路径为 ./legacy
 */
export { default, default as Text, getTextStyle } from '../text-v2'
export { LineHeightIncreaseContext } from './context'
export { computedLineHeight, setComponentsDefaultProps } from './utils'

export type { Props as TextProps, TextType } from './types'
