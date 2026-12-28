/*
 * @Author: czy0729
 * @Date: 2022-06-17 12:56:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-13 22:25:29
 */
import type { TextType, TouchableProps } from '@components'
import type { IconfontNames, Override, ReactNode, TextStyle, ViewStyle } from '@types'

export type Props = Override<
  TouchableProps,
  {
    contentStyle?: ViewStyle
    show?: boolean

    /** 标题左侧图标 */
    icon?: ReactNode
    hd?: ReactNode | string
    hdSize?: number
    ft?: ReactNode | string

    /** 开关行布局，ft 提供独立命名的开关 */
    switchRow?: boolean

    /** 开关校验状态 */
    switchStatus?: string

    /** 开关校验错误 */
    switchError?: string
    arrow?: boolean
    arrowStyle?: TextStyle
    arrowIcon?: IconfontNames
    arrowSize?: number
    information?: string
    informationStyle?: ViewStyle
    informationType?: TextType
    filter?: string

    /** 是否二级关联设置 */
    sub?: boolean
    thumb?:
      | false
      | readonly {
          url: string
          _url?: string
          headers?: Record<string, string>
        }[]
    extra?: ReactNode
    onInfoPress?: () => void
  }
>
