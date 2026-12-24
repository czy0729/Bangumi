/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 03:30:00
 *
 * 小圣杯统一输入框参数
 */
import type { InputInstance, InputProps } from '@components'
import type { IconfontNames, TextStyle, WithViewStyles } from '@types'

export type Props = WithViewStyles<
  Omit<InputProps, 'style' | 'inputStyle'> & {
    /** 外观: field 表单数值框 / search 紧凑搜索框 */
    variant?: 'field' | 'search'

    /** 左侧图标, search 默认放大镜 */
    icon?: IconfontNames

    /** 有内容时显示清空按钮, 默认 search 显示 */
    clearable?: boolean

    /** 输入文字样式 */
    inputStyle?: TextStyle
  }
>

export type { InputInstance }
